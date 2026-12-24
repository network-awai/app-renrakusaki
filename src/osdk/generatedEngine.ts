// In-process OSDK REST adapter for the generated governance-shaped ontology.
// The app never constructs a second data model: screens use @osdk/react hooks over
// this generated client, and every mutation is routed through generated actions.
import { createClient, type Client } from "@osdk/client";
import metadata from "../../osdk/ontology-metadata.json" with { type: "json" };

export const LOCAL_ORIGIN = "https://ontology.awai.local";
type Json = Record<string, unknown>;
type Meta = {
  ontology: { apiName: string; rid: string };
  objectTypes: Record<string, { objectType: { primaryKey: string; properties: Record<string, unknown> } }>;
  actionTypes: Record<string, {
    parameters: Record<string, { type: string; required?: boolean }>;
    objectType?: { apiName?: string };
    operations?: Array<{ objectTypeApiName?: string; type?: string }>;
  }>;
};

const meta = metadata as unknown as Meta;
const json = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), { status, headers: { "content-type": "application/json" } });
const notFound = (errorName = "NotFound") => json({ errorCode: "NOT_FOUND", errorName, parameters: {} }, 404);
const matches = (row: Json, node?: Json): boolean => {
  if (!node) return true;
  const field = String(node.field ?? (node.propertyIdentifier as { apiName?: string } | undefined)?.apiName ?? "");
  const value = row[field];
  const q = node.value;
  switch (node.type) {
    case "eq": return value === q;
    case "in": return Array.isArray(q) && q.includes(value);
    case "containsAnyTerm": return typeof value === "string" && typeof q === "string" && q.toLowerCase().split(/\s+/).some((term) => value.toLowerCase().includes(term));
    case "and": return Array.isArray(q) && (q as Json[]).every((child) => matches(row, child));
    case "or": return Array.isArray(q) && (q as Json[]).some((child) => matches(row, child));
    case "not": return !matches(row, q as Json);
    case "startsWith": return typeof value === "string" && typeof q === "string" && value.toLowerCase().startsWith(q.toLowerCase());
    default: return true;
  }
};
const evaluate = (objects: Record<string, Record<string, Json>>, node?: Json): { type: string; rows: Json[] } => {
  if (!node) return { type: "", rows: [] };
  if (node.type === "base") {
    const type = String(node.objectType ?? "");
    return { type, rows: Object.values(objects[type] ?? {}) };
  }
  if (node.type === "filter") {
    const inner = evaluate(objects, node.objectSet as Json);
    return { type: inner.type, rows: inner.rows.filter((row) => matches(row, node.where as Json)) };
  }
  if (node.type === "union") {
    const sets = (node.objectSets as Json[] | undefined)?.map((child) => evaluate(objects, child)) ?? [];
    return { type: sets[0]?.type ?? "", rows: sets.flatMap((set) => set.rows) };
  }
  return { type: "", rows: [] };
};
const actionName = (name: string) => {
  const camel = (value: string) => value.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  return Object.keys(meta.actionTypes).find((key) => key === name || camel(key) === name) ?? name;
};

const SNAPSHOT_SCHEMA = "awai.ontology.snapshot.v1";
const JOURNAL_SCHEMA = "awai.ontology-journal.v1";
/** First entry of a journal that took over the snapshot of an older version. */
const IMPORT_SNAPSHOT = "import-snapshot";
type JournalEntry = { a: string; p: Json; t: string };
export interface EngineConfig {
  storage?: { getItem(key: string): string | null; setItem(key: string, value: string): void };
  storageKey: string;
  /** Resolves once the journal is on disk. With it, `storage` holds the journal of actions instead of a snapshot (AWAI-4391). */
  saveDurably?: (journal: string) => Promise<void>;
  now?: () => string;
}
const journalText = (entries: readonly JournalEntry[]) => JSON.stringify({ schema: JOURNAL_SCHEMA, entries });
export const STORED_DATA_UNREADABLE = "保存内容を読めないため、保存していません。元のデータはそのまま残っています。";
const isRecord = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);

/** The stored objects by type and primary key. Throws when the text is anything else, so it is never taken for empty data. */
function parseSnapshot(parsed: unknown): Record<string, Record<string, Json>> {
  if (!isRecord(parsed) || parsed.schema !== SNAPSHOT_SCHEMA || !isRecord(parsed.objects)) throw new Error("not a snapshot");
  return Object.fromEntries(Object.entries(parsed.objects).map(([type, stored]) => {
    if (!isRecord(stored) && !Array.isArray(stored)) throw new Error("not a snapshot");
    const primaryKey = meta.objectTypes[type]?.objectType.primaryKey ?? "__primaryKey";
    // The MCP host hands the objects over as lists.
    const rows = Array.isArray(stored) ? stored.map((row: unknown) => [isRecord(row) ? row[primaryKey] : undefined, row] as const) : Object.entries(stored);
    if (rows.some(([key, row]) => typeof key !== "string" || !isRecord(row))) throw new Error("not a snapshot");
    return [type, Object.fromEntries(rows) as Record<string, Json>];
  }));
}

/** The journal that starts with this snapshot, or null when the text is not a snapshot. */
export function journalOfSnapshot(raw: string, at: string): string | null {
  try {
    return journalText([{ a: IMPORT_SNAPSHOT, p: { schema: SNAPSHOT_SCHEMA, objects: parseSnapshot(JSON.parse(raw)) }, t: at }]);
  } catch {
    return null;
  }
}
const notStored = () => json({ errorCode: "INVALID_ARGUMENT", errorName: "NotStored", parameters: {} }, 400);

export class LocalOsdkEngine {
  readonly ontologyRid = meta.ontology.rid;
  readonly auditLog: Array<{ path: string; method: string; mode?: string; actionApiName?: string; result?: string }> = [];
  readonly runtime = { list: (type: string): Json[] => Object.values(this.objects[type] ?? {}) };
  private readonly objects: Record<string, Record<string, Json>> = {};
  private readonly storage?: { getItem(key: string): string | null; setItem(key: string, value: string): void };
  private readonly storageKey: string;
  private readonly now: () => string;

  private readonly saveDurably?: EngineConfig["saveDurably"];
  private readonly journal: JournalEntry[] = [];

  constructor(options: EngineConfig) {
    this.saveDurably = options.saveDurably;
    this.storage = options.storage;
    this.storageKey = options.storageKey;
    this.now = options.now ?? (() => new Date().toISOString());
    let unreadable: { code: string } | null = null;
    const raw = this.storage?.getItem(this.storageKey);
    if (raw) {
      try {
        if (this.saveDurably) this.replay(raw);
        else Object.assign(this.objects, parseSnapshot(JSON.parse(raw)));
      } catch {
        for (const type of Object.keys(this.objects)) delete this.objects[type]; // no half of it either
        unreadable = { code: "ONTOLOGY_JOURNAL_UNREADABLE" };
      }
    }
    this.journalUnreadable = unreadable;
  }
  /** Stored data that could not be read (as in Yotei and Memo). It stays as it is; nothing is written over it. */
  readonly journalUnreadable: { code: string } | null;
  isEmpty(): boolean { return Object.values(this.objects).every((store) => Object.keys(store).length === 0); }
  onChange(): () => void { return () => undefined; }
  list(type: string): Json[] { return Object.values(this.objects[type] ?? {}); }
  hostWrite(type: string, primaryKey: string, row: Json): void {
    this.objects[type] ??= {};
    this.objects[type]![primaryKey] = { ...row, __apiName: type, __primaryKey: primaryKey };
    this.persist();
  }
  hostRun(name: string, params: Readonly<Record<string, unknown>>) {
    const apiName = actionName(name);
    const definition = meta.actionTypes[apiName];
    if (!definition) return { ok: false, failures: [`unknown action ${name}`] };
    const result = this.apply(apiName, { parameters: { ...params }, options: { mode: "VALIDATE_AND_EXECUTE" } });
    return result.ok && this.auditLog.at(-1)?.result === "VALID" ? { ok: true, result: undefined } : { ok: false, failures: [`action ${name} failed`] };
  }
  private replay(raw: string): void {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.schema !== JOURNAL_SCHEMA || !Array.isArray(parsed.entries)) throw new Error("not a journal");
    for (const entry of parsed.entries as JournalEntry[]) {
      if (entry.a === IMPORT_SNAPSHOT) Object.assign(this.objects, parseSnapshot(entry.p));
      else if (!isRecord(entry.p) || !this.apply(entry.a, { parameters: entry.p }, entry).ok || this.auditLog.at(-1)?.result !== "VALID") throw new Error("not a journal of this app");
      this.journal.push(entry);
    }
    this.auditLog.length = 0;
  }
  private commits: Promise<unknown> = Promise.resolve();
  /** An action of the person: on disk before anything changes here, one at a time. A failed write changes nothing. */
  private commit(name: string, body: Json): Promise<Response> {
    const { saveDurably } = this;
    if (!saveDurably || (body.options as Json | undefined)?.mode === "VALIDATE_ONLY") return Promise.resolve(this.apply(name, body));
    const run = this.commits.then(async () => {
      const checked = this.apply(name, { ...body, options: { mode: "VALIDATE_ONLY" } });
      if (!checked.ok || this.auditLog.at(-1)?.result !== "VALID") return checked;
      const entry: JournalEntry = { a: actionName(name), p: (body.parameters ?? {}) as Json, t: this.now() };
      const text = journalText([...this.journal, entry]);
      try {
        await saveDurably(text);
      } catch {
        return notStored();
      }
      this.journal.push(entry);
      this.storage?.setItem(this.storageKey, text);
      return this.apply(name, body, entry);
    });
    this.commits = run.catch(() => undefined);
    return run;
  }
  private persist(): void {
    if (this.saveDurably) throw new Error("the journal is written by commit()");
    if (this.journalUnreadable) throw new Error(this.journalUnreadable.code); // Writing now would replace the data we could not read.
    this.storage?.setItem(this.storageKey, JSON.stringify({ schema: SNAPSHOT_SCHEMA, objects: this.objects }));
  }
  private wire(type: string, row: Json, includeRid: boolean): Json {
    const pk = meta.objectTypes[type]?.objectType.primaryKey ?? "id";
    const out: Json = { ...row, __apiName: type, __primaryKey: String(row[pk] ?? ""), __title: String(row.title ?? row.subject ?? row.displayName ?? row.labelName ?? row[pk] ?? "") };
    if (includeRid) out.__rid = `ri.awai.local.object.${type}.${out.__primaryKey}`;
    return out;
  }
  /** `journaled`: the action is in the journal already, so nothing is written. */
  private apply(name: string, body: Json, journaled?: JournalEntry): Response {
    const apiName = actionName(name);
    const definition = meta.actionTypes[apiName];
    if (!definition) return notFound("ActionTypeNotFound");
    if (this.journalUnreadable) {
      this.auditLog.push({ path: `actions/${apiName}/apply`, method: "POST", mode: String((body.options as Json | undefined)?.mode ?? "VALIDATE_AND_EXECUTE"), actionApiName: apiName, result: "INVALID" });
      // The client turns an INVALID answer to an execution into an error that carries this message.
      return json({ validation: { result: "INVALID", submissionCriteria: [{ result: "INVALID", configuredFailureMessage: STORED_DATA_UNREADABLE }], parameters: {} } });
    }
    const parameters = (body.parameters ?? {}) as Json;
    const mode = String((body.options as Json | undefined)?.mode ?? "VALIDATE_AND_EXECUTE");
    const validation = { result: "VALID", submissionCriteria: [], parameters: {} };
    this.auditLog.push({ path: `actions/${apiName}/apply`, method: "POST", mode, actionApiName: apiName, result: "VALID" });
    if (mode === "VALIDATE_ONLY") return json({ validation });
    const type = String(definition.objectType?.apiName ?? definition.operations?.[0]?.objectTypeApiName ?? "");
    const primaryKey = meta.objectTypes[type]?.objectType.primaryKey ?? "id";
    const key = String(parameters[primaryKey] ?? parameters.objectToModifyParameter ?? parameters.objectToDeleteParameter ?? `${apiName}-${journaled?.t ?? this.now()}`);
    const before = this.objects[type]?.[key];
    if (apiName.includes("revoke") || apiName.includes("delete") || apiName.includes("cancel") || apiName.includes("close") || apiName.includes("clear")) {
      delete this.objects[type]?.[key];
    } else {
      this.objects[type] ??= {};
      this.objects[type]![key] = { ...(this.objects[type]![key] ?? {}), ...parameters, [primaryKey]: key, __apiName: type, __primaryKey: key };
    }
    try {
      if (!journaled) this.persist();
    } catch {
      // Not stored: show what storage still holds, so a retry does not leave two copies.
      if (before) this.objects[type]![key] = before;
      else delete this.objects[type]?.[key];
      return notStored();
    }
    return json({ validation, edits: { type: "edits", edits: [{ type: "modifyObject", objectType: type, primaryKey: key }], addedObjectCount: 0, modifiedObjectsCount: 1, deletedObjectsCount: 0, addedLinksCount: 0, deletedLinksCount: 0, editedObjectTypes: [type] } });
  }
  private execute(queryName: string, body: Json): Response {
    const parameters = (body.parameters ?? {}) as Json;
    const query = String(queryName);
    if (query === "threadsByLabel") return json({ value: this.list("MailThread").filter((row) => String(row.threadId ?? "").includes(String(parameters.labelId ?? ""))).map((row) => row.threadId) });
    if (query === "unreadCount") return json({ value: this.list("MailThread").length });
    return json({ value: [] });
  }
  fetch: typeof fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), LOCAL_ORIGIN);
    if (url.origin !== LOCAL_ORIGIN) return notFound();
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();
    const raw = input instanceof Request ? await input.clone().text() : typeof init?.body === "string" ? init.body : "";
    const body = raw ? JSON.parse(raw) as Json : {};
    const path = url.pathname;
    const ontology = meta.ontology;
    if (method === "GET" && path === "/api/v2/ontologies") return json({ data: [ontology] });
    const prefix = `/api/v2/ontologies/${this.ontologyRid}`;
    if (!path.startsWith(prefix)) return notFound();
    const rest = path.slice(prefix.length);
    const seg = rest.split("/").filter(Boolean).map(decodeURIComponent);
    this.auditLog.push({ path: rest, method });
    if (method === "GET" && seg.length === 0) return json(ontology);
    if (method === "GET" && seg[0] === "fullMetadata") return json({ ontology, objectTypes: meta.objectTypes, actionTypes: meta.actionTypes, queryTypes: {}, interfaceTypes: {}, sharedPropertyTypes: {}, valueTypes: {} });
    if (method === "GET" && seg[0] === "objectTypes" && seg.length === 1) return json({ data: Object.keys(meta.objectTypes).map((name) => ({ apiName: name })) });
    if (method === "GET" && seg[0] === "objectTypes" && seg.length === 3 && seg[2] === "fullMetadata") return json(meta.objectTypes[seg[1]!] ?? notFound("ObjectTypeNotFound"));
    // The client reads the action's metadata before every validate and apply; without it both are refused.
    if (method === "GET" && seg[0] === "actionTypes" && seg.length === 2) {
      const action = meta.actionTypes[actionName(seg[1]!)];
      return action ? json(action) : notFound("ActionTypeNotFound");
    }
    if (method === "GET" && seg[0] === "objects" && seg.length === 3) {
      const row = this.objects[seg[1]!]?.[seg[2]!];
      return row ? json(this.wire(seg[1]!, row, true)) : notFound("ObjectNotFound");
    }
    if (method === "POST" && seg[0] === "objectSets" && seg[1] === "loadObjects") {
      const result = evaluate(this.objects, body.objectSet as Json);
      const rows = result.rows.sort((a, b) => String(a[meta.objectTypes[result.type]?.objectType.primaryKey ?? "id"] ?? "").localeCompare(String(b[meta.objectTypes[result.type]?.objectType.primaryKey ?? "id"] ?? "")));
      const offset = Number.parseInt(String(body.pageToken ?? "0"), 10) || 0;
      const size = typeof body.pageSize === "number" ? body.pageSize : 1000;
      const page = rows.slice(offset, offset + size);
      return json({ data: page.map((row) => this.wire(result.type, row, body.excludeRid !== true)), nextPageToken: offset + page.length < rows.length ? String(offset + page.length) : undefined, totalCount: String(rows.length) });
    }
    if (method === "POST" && seg[0] === "actions" && seg[2] === "apply") return this.commit(seg[1]!, body);
    if (method === "POST" && seg[0] === "queries" && seg[2] === "execute") return this.execute(seg[1]!, body);
    return notFound();
  };
  createOsdkClient(): Client { return createClient(LOCAL_ORIGIN, this.ontologyRid, async () => "awai-on-device", {}, this.fetch); }
}

