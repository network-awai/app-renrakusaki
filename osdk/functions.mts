// Query types (Functions) answering the main Contacts questions. Pure, deterministic reads over the object store.
import { executeQuery, normalizeEmail, normalizePhone, type QueryImpl, type StoredRecord, type StoreView, type UserRuntime } from "./oac-kit.mts";
import { USER_MODEL } from "./user-model.mts";

// Code-point ordering (locale-independent, deterministic across hosts).
const cmp = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
const byName = (a: StoredRecord, b: StoredRecord) =>
  cmp(String(a.displayName), String(b.displayName)) || cmp(String(a.personId), String(b.personId));

function activePeople(view: StoreView, ids: Iterable<unknown>): StoredRecord[] {
  const out = new Map<string, StoredRecord>();
  for (const pid of ids) {
    const p = view.get("Person", String(pid));
    if (p && p.state === "active") out.set(String(p.personId), p);
  }
  return [...out.values()].sort(byName);
}

const normalizeName = (name: unknown) => String(name ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();

export const QUERY_IMPLS: Readonly<Record<string, QueryImpl>> = {
  findPersonByEmail: (view, { address }) => {
    const wanted = normalizeEmail(String(address));
    return activePeople(view, view.list("EmailAddress").filter((e) => normalizeEmail(String(e.address)) === wanted).map((e) => e.personId));
  },
  findPersonByPhone: (view, { phone }) => {
    const wanted = normalizePhone(String(phone));
    return activePeople(view, view.list("PhoneNumber").filter((p) => normalizePhone(String(p.e164)) === wanted).map((p) => p.personId));
  },
  membersOfGroup: (view, { groupId }) =>
    activePeople(view, view.list("GroupMembership").filter((m) => m.groupId === groupId).map((m) => m.personId)),
  possibleDuplicates: (view, { personId }) => {
    const self = view.get("Person", String(personId));
    if (!self) return [];
    const emails = new Set(view.list("EmailAddress").filter((e) => e.personId === personId).map((e) => normalizeEmail(String(e.address))));
    const phones = new Set(view.list("PhoneNumber").filter((p) => p.personId === personId).map((p) => normalizePhone(String(p.e164))));
    const name = normalizeName(self.displayName);
    const candidates = new Set<unknown>();
    for (const e of view.list("EmailAddress")) if (emails.has(normalizeEmail(String(e.address)))) candidates.add(e.personId);
    for (const p of view.list("PhoneNumber")) if (phones.has(normalizePhone(String(p.e164)))) candidates.add(p.personId);
    for (const p of view.list("Person")) if (name && normalizeName(p.displayName) === name) candidates.add(p.personId);
    candidates.delete(personId);
    return activePeople(view, candidates);
  },
};

export function runQuery(runtime: UserRuntime, apiName: string, params: Readonly<Record<string, unknown>>) {
  return executeQuery(USER_MODEL, QUERY_IMPLS, runtime, apiName, params);
}
