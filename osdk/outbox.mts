// ContactShare outbox: hands queued shares to a host transport, at most once, and only while egress is on.
//
// Green-Cross (ADR-2608130100): egress is off by default. This module opens no connection itself; without
// `egressPermitted: true` AND a transport it sends nothing and writes nothing.
//
// States: queued -> sending -> delivered; queued -> expired; queued -> revoked (revoke-contact-share).
//   - "sending" is written durably BEFORE the transport is called. If the outcome is never learned (crash,
//     throw, unreadable receipt) the share stays "sending" and is reported, never re-sent.
//   - "delivered" means the transport accepted custody, not that the recipient has read or received it.
//   - These states are written by the host through OutboxStore. No user action sets them, so an OSDK client
//     cannot forge a delivery.
//
// Seams owned by other repos (dependencies; nothing here implements them):
//   - network-awai/app-otegami, mail outbox: builds the contact card from `personId` and mails it to
//     `recipientAddress`. It must dedupe on `idempotencyKey` and recheck `consentExpiresAt` if it queues again.
//   - network-awai/awai-os, host transport: owns the egress switch, supplies `egressPermitted` and a
//     ShareTransport that bridges to otegami, and decides when to call flushOutbox. It must run one flushing
//     host per store: the claim is atomic within one process, not across processes.
import { createHash } from "node:crypto";
import { guardFailures, recipientSetDigest, type ObjectStores, type StoredRecord } from "./oac-kit.mts";

/** Deterministic per shareId, so every attempt for one share carries the same key. */
export function shareIdempotencyKey(shareId: string): string {
  return createHash("sha256").update(`renrakusaki.ContactShare.v1\n${shareId}`).digest("hex");
}

/** What the transport receives: references only, never card content. */
export interface ShareEnvelope {
  readonly idempotencyKey: string;
  readonly shareId: string;
  readonly personId: string;
  readonly recipientAddress: string;
  readonly consentId: string;
  readonly consentExpiresAt: string;
}

export type ShareReceipt =
  /** The transport took custody. Must echo the envelope's key. */
  | { readonly status: "accepted"; readonly idempotencyKey: string }
  /** The transport guarantees nothing was sent; the share goes back to the queue. */
  | { readonly status: "not-sent"; readonly idempotencyKey: string; readonly reason: string };

export interface ShareTransport {
  /** Must settle (apply its own timeout). A throw means "outcome unknown", not "not sent". */
  send(envelope: ShareEnvelope): Promise<ShareReceipt>;
}

/** LocalOntologyEngine satisfies this as is. */
export interface OutboxStore {
  list(objectType: string): StoredRecord[];
  /** Must be durable when it returns, and throw when it is not. */
  hostWrite(objectType: string, primaryKey: string, record: StoredRecord): void;
}

/** OutboxStore over plain stores (createContactsRuntime). A failed `persist` undoes the write. */
export function createOutboxStore(stores: ObjectStores, persist: (stores: ObjectStores) => void): OutboxStore {
  return {
    list: (objectType) => Object.values(stores[objectType] ?? {}),
    hostWrite: (objectType, primaryKey, record) => {
      const objects = (stores[objectType] ??= {});
      const previous = objects[primaryKey];
      objects[primaryKey] = record;
      try {
        persist(stores);
      } catch (error) {
        if (previous) objects[primaryKey] = previous;
        else delete objects[primaryKey];
        throw error;
      }
    },
  };
}

export interface FlushOptions {
  /** Only the literal `true` opens the outbox. */
  readonly egressPermitted?: boolean;
  readonly transport?: ShareTransport;
  readonly clock?: () => string;
}

export type FlushOutcome =
  | "delivered"
  /** Consent ran out while queued; never sent, terminal. */
  | "expired"
  /** Not sent; still queued. */
  | "blocked"
  /** Claimed, but the outcome is unknown (or another flush is still sending it). Never re-sent. */
  | "unconfirmed";

export interface FlushItem {
  readonly shareId: string;
  readonly idempotencyKey: string;
  readonly outcome: FlushOutcome;
  readonly reason?: string;
}

export interface FlushReport {
  /** False when the outbox was closed: nothing was sent or changed. */
  readonly ok: boolean;
  readonly reason?: "EGRESS_OFF" | "TRANSPORT_ABSENT";
  /** Shares still open at the start of this flush. Revoked, expired and delivered ones do not appear. */
  readonly items: readonly FlushItem[];
}

export async function flushOutbox(store: OutboxStore, options: FlushOptions = {}): Promise<FlushReport> {
  const { transport } = options;
  if (options.egressPermitted !== true) return { ok: false, reason: "EGRESS_OFF", items: [] };
  if (typeof transport?.send !== "function") return { ok: false, reason: "TRANSPORT_ABSENT", items: [] };
  const clock = options.clock ?? (() => new Date().toISOString());

  const shareIds = store
    .list("ContactShare")
    .filter((s) => s.state === "queued" || s.state === "sending")
    .sort((a, b) => compare(String(a.createdAt), String(b.createdAt)) || compare(String(a.shareId), String(b.shareId)))
    .map((s) => String(s.shareId));
  const items: FlushItem[] = [];
  for (const shareId of shareIds) {
    const item = await flushOne(store, transport, clock, shareId);
    if (item) items.push(item);
  }
  return { ok: true, items };
}

async function flushOne(store: OutboxStore, transport: ShareTransport, clock: () => string, shareId: string): Promise<FlushItem | undefined> {
  const idempotencyKey = shareIdempotencyKey(shareId);
  const item = (outcome: FlushOutcome, reason?: string): FlushItem => ({ shareId, idempotencyKey, outcome, ...(reason ? { reason } : {}) });
  /** Writes onto the current record, so edits made while a send was in flight survive. */
  const write = (set: StoredRecord): boolean => {
    try {
      store.hostWrite("ContactShare", shareId, { ...find(store, "ContactShare", "shareId", shareId), ...set, updatedAt: clock() });
      return true;
    } catch {
      return false;
    }
  };

  // Read again: an earlier send in this flush awaited, and the user may have revoked this share meanwhile.
  const share = find(store, "ContactShare", "shareId", shareId);
  if (share?.state === "sending") return item("unconfirmed", "OUTCOME_UNKNOWN");
  if (share?.state !== "queued") return undefined;

  const consent = find(store, "TransmissionConsent", "consentId", share.consentId);
  const now = Date.parse(clock());
  const expiresAt = Date.parse(String(consent?.expiresAt));
  if (consent && expiresAt <= now) {
    return write({ state: "expired" }) ? item("expired", "CONSENT_EXPIRED") : item("blocked", "PERSIST_FAILED");
  }
  const envelope: ShareEnvelope = {
    idempotencyKey,
    shareId,
    personId: String(share.personId),
    recipientAddress: String(share.recipientAddress),
    consentId: String(share.consentId),
    consentExpiresAt: String(consent?.expiresAt),
  };
  const refusal = refusalReason(store, share, consent, envelope, expiresAt > now);
  if (refusal) return item("blocked", refusal);

  // No await between the state check above and this claim, so a concurrent flush cannot claim it too.
  if (!write({ state: "sending", idempotencyKey })) return item("blocked", "PERSIST_FAILED");

  let receipt: ShareReceipt;
  try {
    receipt = await transport.send(envelope);
  } catch {
    return item("unconfirmed", "TRANSPORT_THREW");
  }
  if (receipt?.idempotencyKey !== idempotencyKey) return item("unconfirmed", "RECEIPT_MISMATCH");
  if (receipt.status === "accepted") {
    return write({ state: "delivered" }) ? item("delivered") : item("unconfirmed", "PERSIST_FAILED");
  }
  if (receipt.status === "not-sent") {
    return write({ state: "queued" }) ? item("blocked", "TRANSPORT_NOT_SENT") : item("unconfirmed", "PERSIST_FAILED");
  }
  return item("unconfirmed", "RECEIPT_MISMATCH");
}

function refusalReason(
  store: OutboxStore,
  share: StoredRecord,
  consent: StoredRecord | undefined,
  envelope: ShareEnvelope,
  unexpired: boolean,
): string | undefined {
  if (!consent) return "CONSENT_NOT_FOUND";
  if (!unexpired) return "CONSENT_EXPIRY_UNREADABLE";
  // share-person consumes the grant, so the consent behind a queued share is always "used".
  if (consent.state !== "used") return "CONSENT_NOT_ACTIVE";
  if (consent.actionScope !== "share-person") return "CONSENT_SCOPE_MISMATCH";
  if (consent.recipientSetSha256 !== recipientSetDigest([envelope.recipientAddress])) return "CONSENT_RECIPIENT_MISMATCH";
  if (find(store, "Person", "personId", share.personId)?.state !== "active") return "PERSON_NOT_ACTIVE";
  // Shares queued before the key was stored have none; a different key means the record was altered.
  if (share.idempotencyKey !== undefined && share.idempotencyKey !== envelope.idempotencyKey) return "IDEMPOTENCY_KEY_MISMATCH";
  if (guardFailures({ ...envelope }).length > 0) return "GUARD_REJECTED";
  return undefined;
}

function find(store: OutboxStore, objectType: string, primaryKey: string, value: unknown): StoredRecord | undefined {
  return store.list(objectType).find((r) => r[primaryKey] === value);
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
