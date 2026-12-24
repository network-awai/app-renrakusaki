// Outbox delivery contract. Synthetic data only (RFC 2606 domains).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { recipientSetDigest } from "./oac-kit.mts";
import { createOutboxStore, flushOutbox, shareIdempotencyKey, type ShareEnvelope, type ShareReceipt } from "./outbox.mts";
import { createContactsRuntime } from "./runtime.mts";

const T0 = "2026-12-24T09:00:00.000Z";
const EXPIRY = "2026-12-24T09:05:00.000Z";

function setup(...shareIds: string[]) {
  let now = T0;
  let disk = "";
  let diskFails = false;
  const clock = () => now;
  const rt = createContactsRuntime({ clock });
  const store = createOutboxStore(rt.stores, (stores) => {
    if (diskFails) throw new Error("disk full");
    disk = JSON.stringify(stores);
  });
  const ok = (action: string, params: Record<string, unknown>) => {
    const r = rt.run(action, params);
    assert.equal(r.ok, true, `${action}: ${r.failures.join("; ")}`);
  };
  ok("create-person", { personId: "p-bob", displayName: "Bob Example" });
  for (const id of shareIds) {
    const recipientAddress = `${id}@example.org`;
    ok("grant-transmission-consent", { consentId: `c-${id}`, actionScope: "share-person", recipientSetSha256: recipientSetDigest([recipientAddress]), expiresAt: EXPIRY });
    ok("share-person", { shareId: id, personId: "p-bob", recipientAddress, consentId: `c-${id}` });
  }
  const sent: ShareEnvelope[] = [];
  const transport = (reply: (e: ShareEnvelope) => ShareReceipt | Promise<ShareReceipt> = (e) => ({ status: "accepted", idempotencyKey: e.idempotencyKey })) => ({
    send: async (e: ShareEnvelope) => {
      sent.push(e);
      return reply(e);
    },
  });
  return {
    rt, store, ok, sent, transport, clock,
    state: (id: string) => rt.view.get("ContactShare", id)?.state,
    diskState: (id: string) => JSON.parse(disk).ContactShare[id].state,
    setNow: (t: string) => { now = t; },
    failDisk: (v: boolean) => { diskFails = v; },
    flush: (t = transport()) => flushOutbox(store, { egressPermitted: true, transport: t, clock }),
  };
}

describe("ContactShare outbox", () => {
  it("queues with a deterministic key and stays untouched while egress is off", async () => {
    const w = setup("s-1");
    assert.equal(w.rt.view.get("ContactShare", "s-1")?.idempotencyKey, shareIdempotencyKey("s-1"));
    assert.notEqual(shareIdempotencyKey("s-1"), shareIdempotencyKey("s-2"));
    w.setNow("2026-12-24T10:00:00.000Z"); // even an expired item is not rewritten
    const before = structuredClone(w.rt.stores);
    for (const egressPermitted of [false, undefined, "true" as never]) {
      const r = await flushOutbox(w.store, { egressPermitted, transport: w.transport(), clock: w.clock });
      assert.deepEqual(r, { ok: false, reason: "EGRESS_OFF", items: [] });
    }
    assert.deepEqual(w.rt.stores, before);
    assert.equal(w.sent.length, 0);
  });

  it("fails closed without a transport", async () => {
    const w = setup("s-1");
    const before = structuredClone(w.rt.stores);
    assert.deepEqual(await flushOutbox(w.store, { egressPermitted: true, clock: w.clock }), { ok: false, reason: "TRANSPORT_ABSENT", items: [] });
    assert.deepEqual(w.rt.stores, before);
  });

  it("delivers with the idempotency key once egress is on; the claim is durable before the send", async () => {
    const w = setup("s-1");
    const r = await w.flush(w.transport((e) => {
      assert.equal(w.diskState("s-1"), "sending");
      return { status: "accepted", idempotencyKey: e.idempotencyKey };
    }));
    assert.deepEqual(r, { ok: true, items: [{ shareId: "s-1", idempotencyKey: shareIdempotencyKey("s-1"), outcome: "delivered" }] });
    assert.deepEqual(w.sent, [{
      idempotencyKey: shareIdempotencyKey("s-1"), shareId: "s-1", personId: "p-bob",
      recipientAddress: "s-1@example.org", consentId: "c-s-1", consentExpiresAt: EXPIRY,
    }]);
    assert.equal(w.diskState("s-1"), "delivered");
    assert.match(w.rt.run("revoke-contact-share", { shareId: "s-1" }).failures.join(), /SHARE_NOT_QUEUED/);
  });

  it("a duplicate flush, later or concurrent, sends nothing again", async () => {
    const w = setup("s-1", "s-2");
    await Promise.all([w.flush(), w.flush()]);
    assert.deepEqual(w.sent.map((e) => e.shareId).sort(), ["s-1", "s-2"]);
    const before = structuredClone(w.rt.stores);
    assert.deepEqual(await w.flush(), { ok: true, items: [] });
    assert.equal(w.sent.length, 2);
    assert.deepEqual(w.rt.stores, before);
  });

  it("skips a share revoked while queued, including one revoked during the flush", async () => {
    const w = setup("s-1", "s-2", "s-3");
    w.ok("revoke-contact-share", { shareId: "s-1" });
    await w.flush(w.transport((e) => {
      w.ok("revoke-contact-share", { shareId: "s-3" });
      return { status: "accepted", idempotencyKey: e.idempotencyKey };
    }));
    assert.deepEqual(w.sent.map((e) => e.shareId), ["s-2"]);
    assert.equal(w.state("s-1"), "revoked");
    assert.equal(w.state("s-3"), "revoked");
  });

  it("marks and reports consent that expired in the queue, without sending", async () => {
    const w = setup("s-1");
    w.setNow(EXPIRY); // the boundary itself counts as expired
    assert.deepEqual((await w.flush()).items.map((i) => [i.outcome, i.reason]), [["expired", "CONSENT_EXPIRED"]]);
    assert.equal(w.diskState("s-1"), "expired");
    w.setNow(T0); // terminal, even if the clock moves back
    assert.deepEqual((await w.flush()).items, []);
    assert.equal(w.sent.length, 0);
  });

  it("blocks, and leaves queued, a share whose consent, person, key or clock does not check out", async () => {
    const cases: Array<[string, (w: ReturnType<typeof setup>) => void]> = [
      ["CONSENT_NOT_FOUND", (w) => { delete w.rt.stores.TransmissionConsent["c-s-1"]; }],
      ["CONSENT_NOT_ACTIVE", (w) => { w.rt.stores.TransmissionConsent["c-s-1"].state = "revoked"; }],
      ["CONSENT_SCOPE_MISMATCH", (w) => { w.rt.stores.TransmissionConsent["c-s-1"].actionScope = "other"; }],
      ["CONSENT_EXPIRY_UNREADABLE", (w) => { w.rt.stores.TransmissionConsent["c-s-1"].expiresAt = "soon"; }],
      ["CONSENT_EXPIRY_UNREADABLE", (w) => { w.setNow("not a time"); }],
      ["CONSENT_RECIPIENT_MISMATCH", (w) => { w.rt.stores.ContactShare["s-1"].recipientAddress = "eve@example.org"; }],
      ["PERSON_NOT_ACTIVE", (w) => { w.ok("trash-person", { personId: "p-bob" }); }],
      ["IDEMPOTENCY_KEY_MISMATCH", (w) => { w.rt.stores.ContactShare["s-1"].idempotencyKey = "0".repeat(64); }],
      ["PERSIST_FAILED", (w) => { w.failDisk(true); }],
    ];
    for (const [reason, arrange] of cases) {
      const w = setup("s-1");
      arrange(w);
      assert.deepEqual((await w.flush()).items.map((i) => [i.outcome, i.reason]), [["blocked", reason]]);
      assert.equal(w.sent.length, 0, reason);
      assert.equal(w.state("s-1"), "queued", reason);
    }
  });

  it("never re-sends when the outcome is unknown", async () => {
    const replies: Array<(w: ReturnType<typeof setup>, e: ShareEnvelope) => ShareReceipt> = [
      () => { throw new Error("connection lost"); },
      () => ({ status: "accepted", idempotencyKey: "0".repeat(64) }),
      () => undefined as never,
      (_w, e) => ({ status: "maybe", idempotencyKey: e.idempotencyKey }) as never,
      (w, e) => { w.failDisk(true); return { status: "accepted", idempotencyKey: e.idempotencyKey }; },
    ];
    for (const reply of replies) {
      const w = setup("s-1");
      assert.equal((await w.flush(w.transport((e) => reply(w, e)))).items[0].outcome, "unconfirmed");
      w.failDisk(false);
      assert.equal(w.diskState("s-1"), "sending");
      assert.equal((await w.flush()).items[0].outcome, "unconfirmed");
      assert.equal(w.sent.length, 1);
    }
  });

  it("requeues only on an explicit not-sent receipt, and retries with the same key", async () => {
    const w = setup("s-1");
    const r = await w.flush(w.transport((e) => ({ status: "not-sent", idempotencyKey: e.idempotencyKey, reason: "offline" })));
    assert.deepEqual(r.items.map((i) => [i.outcome, i.reason]), [["blocked", "TRANSPORT_NOT_SENT"]]);
    assert.equal(w.state("s-1"), "queued");
    assert.equal((await w.flush()).items[0].outcome, "delivered");
    assert.equal(w.sent[0].idempotencyKey, w.sent[1].idempotencyKey);
  });
});
