// Shared Ontology-as-Code kit for Awai standard apps (codex:awai-apps-oac-100).
//
// One declarative user model (objects, links, actions, queries) drives three things:
//   1. ontology.mts   -> @osdk/maker defineObject / defineLink / define{Create,Modify,Delete}ObjectAction
//   2. generate-sdk   -> Foundry QueryTypeV2 metadata so @osdk/generator emits typed query (Function) defs
//   3. this runtime   -> fail-closed in-process execution with VALIDATE_ONLY -> VALIDATE_AND_EXECUTE tickets
//
// No @osdk/maker import here: the runtime and tests must load without the build toolchain.
import { createHash } from "node:crypto";

export type PropKind = "string" | "integer" | "double" | "boolean" | "timestamp";
export type PropFormat = "email" | "e164" | "iso-country" | "sha256" | "cid" | "domain" | "mime";

export interface PropSpec {
  readonly kind: PropKind;
  readonly array?: boolean;
  readonly enum?: readonly string[];
  /** Required on create. */
  readonly required?: boolean;
  /** Object type api name this property references (local, or namespaced cross-app such as "renrakusaki.Person"). */
  readonly ref?: string;
  readonly format?: PropFormat;
  /** Set by the runtime (createdAt / updatedAt / derived state); never a user parameter. */
  readonly system?: boolean;
  readonly description?: string;
}

export interface ObjectSpec {
  readonly apiName: string;
  readonly displayName: string;
  readonly pluralDisplayName: string;
  readonly description: string;
  readonly primaryKey: string;
  readonly title: string;
  readonly properties: Readonly<Record<string, PropSpec>>;
  /** Declared by a hand-written defineObject in ontology.mts (kit only adds actions/links for it). */
  readonly declaredInOntology?: boolean;
}

/** A type owned by a sibling Awai app, referenced by api name (never copied). */
export interface ExternalObjectSpec {
  readonly apiName: string;
  readonly repo: string;
  readonly displayName: string;
  readonly pluralDisplayName: string;
  readonly primaryKey: string;
  readonly title: string;
  readonly properties: Readonly<Record<string, PropKind>>;
  /** "confirmed" when the owning repo's main branch declares it; "hypothesis" while its PR is pending. */
  readonly verificationState: "confirmed" | "hypothesis";
}

export interface LinkSpec {
  readonly apiName: string;
  /** Object on the "one" side (the referenced object). */
  readonly one: string;
  /** Object on the "many" side (holds the foreign key). */
  readonly many: string;
  readonly foreignKey: string;
  /** Link name on the one side, pointing to many. */
  readonly oneToManyName: string;
  /** Link name on the many side, pointing to one. */
  readonly manyToOneName: string;
}

export type ActionKind = "create" | "modify" | "delete";

export interface ActionContext {
  readonly params: Readonly<Record<string, unknown>>;
  readonly existing?: Readonly<Record<string, unknown>>;
  readonly store: StoreView;
  readonly now: string;
}

export type SideEdit =
  | { readonly type: "modify"; readonly objectType: string; readonly primaryKey: string; readonly set: Readonly<Record<string, unknown>> }
  | { readonly type: "delete"; readonly objectType: string; readonly primaryKey: string };

/** Static `set` value replaced by the execution time (emitted as a Maker currentTime mapping). */
export const NOW = "$now" as const;

export interface ActionSpec {
  readonly apiName: string;
  readonly displayName: string;
  readonly description: string;
  readonly kind: ActionKind;
  readonly objectType: string;
  /** create: user parameters (default: every non-system property). modify: editable properties. */
  readonly params?: readonly string[];
  /** modify: parameters that must be supplied. */
  readonly requiredParams?: readonly string[];
  /** Static values written on execute (e.g. { state: "archived" }); NOW = execution time. */
  readonly set?: Readonly<Record<string, unknown>>;
  /** Fields computed from other objects (function-backed action semantics); validated like parameters. */
  readonly derive?: (ctx: ActionContext) => Readonly<Record<string, unknown>>;
  /** External transmission (send / invite / share outside): gated by the KOTOBA-164 consent scope rule. */
  readonly externalTransmission?: {
    readonly recipientParams: readonly string[];
    readonly reversible: false;
    readonly personalData: true;
  };
  /** Deterministic domain validation; returns failure messages (empty = valid). */
  readonly rule?: (ctx: ActionContext) => string[];
  /** Atomic follow-up edits on other objects (function-backed action semantics). */
  readonly sideEdits?: (ctx: ActionContext & { readonly record: Readonly<Record<string, unknown>> }) => SideEdit[];
}

export type QueryParamType = "string" | "timestamp" | "integer" | "boolean";

export interface QuerySpec {
  readonly apiName: string;
  readonly displayName: string;
  readonly description: string;
  readonly version: string;
  readonly parameters: Readonly<Record<string, { readonly type: QueryParamType; readonly required: boolean; readonly description: string }>>;
  readonly output: { readonly objectSet: string } | { readonly type: "integer" };
}

export interface UserModel {
  readonly namespace: string;
  readonly objects: readonly ObjectSpec[];
  readonly externalObjects: readonly ExternalObjectSpec[];
  readonly links: readonly LinkSpec[];
  readonly actions: readonly ActionSpec[];
  readonly queries: readonly QuerySpec[];
}

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

// ---------------------------------------------------------------------------
// KOTOBA-164 consent scope (owner-gates-policy rule 4): derive the consent scope from
// reversibility, impact scope, external transmission and personal data. Fail closed.
// ---------------------------------------------------------------------------
export type ConsentScope = "none" | "owner-implicit" | "explicit-per-action";

export function evaluateConsentScope(input: {
  readonly reversible: boolean;
  readonly impactScope: "self" | "owned" | "external";
  readonly externalTransmission: boolean;
  readonly personalData: boolean;
}): ConsentScope {
  if (input.externalTransmission || input.impactScope === "external") return "explicit-per-action";
  if (!input.reversible && input.personalData) return "explicit-per-action";
  if (!input.reversible || input.personalData) return "owner-implicit";
  return "none";
}

/** Order-independent digest of a recipient set; consent grants bind to it. */
export function recipientSetDigest(recipients: readonly string[]): string {
  const normalized = [...new Set(recipients.map((r) => r.trim().toLowerCase()))].sort();
  return createHash("sha256").update(normalized.join("\n")).digest("hex");
}

// ---------------------------------------------------------------------------
// Format validators (synthetic fixtures only; see isSyntheticEmail / isSyntheticPhone).
// ---------------------------------------------------------------------------
const FORMAT_RE: Record<PropFormat, RegExp> = {
  email: /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/,
  e164: /^\+[1-9][0-9]{6,14}$/,
  "iso-country": /^[A-Z]{2}$/,
  sha256: /^[0-9a-f]{64}$/,
  cid: /^b[a-z2-7]{20,}$/,
  domain: /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/,
  mime: /^[a-z]+\/[a-z0-9.+-]+$/,
};

export function normalizeEmail(address: string): string {
  return address.trim().toLowerCase();
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^0-9+]/g, "");
  return digits.startsWith("+") ? digits : `+${digits}`;
}

/** RFC 2606 / RFC 6761 reserved domains only: fixtures must never hold real addresses. */
export function isSyntheticEmail(address: string): boolean {
  return /@(?:[a-z0-9-]+\.)*(?:example\.(?:com|org|net)|example|test|invalid)$/i.test(address.trim());
}

/** NANP fictional range +1-555-0100..0199 only. */
export function isSyntheticPhone(e164: string): boolean {
  return /^\+1[2-9][0-9]{2}55501[0-9]{2}$/.test(e164) || /^\+155501[0-9]{2}$/.test(e164);
}

// ---------------------------------------------------------------------------
// Green-Cross (ADR-2608130100) and Credential Cards (ADR-0093) guards.
// ---------------------------------------------------------------------------
const FORBIDDEN_KEYS = new Set([
  "bodytext",
  "bodyhtml",
  "plaintext",
  "plaintextbody",
  "privatekey",
  "private_key",
  "passphrase",
  "secret",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "authorization",
  "cookie",
]);

const SECRET_PATTERNS = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\blin_api_[A-Za-z0-9_]{16,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----/,
];

const FORBIDDEN_HOST_RE = /(^|[.@])gftd(\.|$)/i;

export function guardFailures(params: Readonly<Record<string, unknown>>): string[] {
  const failures: string[] = [];
  if (params.egressPermitted === true) {
    failures.push("GREEN_CROSS_EGRESS_FORBIDDEN (ADR-2608130100): egressPermitted=true rejected fail-closed");
  }
  for (const [key, value] of Object.entries(params)) {
    if (FORBIDDEN_KEYS.has(key.toLowerCase())) {
      failures.push(`ADR_0093_FORBIDDEN_KEY: parameter "${key}" is prohibited`);
    }
    const values = Array.isArray(value) ? value : [value];
    for (const v of values) {
      if (typeof v !== "string") continue;
      if (SECRET_PATTERNS.some((re) => re.test(v))) failures.push(`ADR_0093_SECRET_PATTERN: secret-like value in "${key}"`);
      if (FORBIDDEN_HOST_RE.test(v)) failures.push(`GFTD_ACCESS_FORBIDDEN: "${key}" references a *.gftd.* host`);
    }
  }
  return failures;
}

// ---------------------------------------------------------------------------
// Runtime
// ---------------------------------------------------------------------------
export type StoredRecord = Record<string, unknown>;
export type ObjectStores = Record<string, Record<string, StoredRecord>>;

export interface StoreView {
  get(objectType: string, primaryKey: string): StoredRecord | undefined;
  list(objectType: string): StoredRecord[];
}

export interface ActionResult {
  readonly ok: boolean;
  readonly mode: ExecutionMode;
  readonly actionApiName: string;
  readonly validationDigest: string;
  readonly failures: readonly string[];
  readonly edits: readonly { type: "addObject" | "modifyObject" | "deleteObject"; objectType: string; primaryKey: string }[];
  readonly record?: StoredRecord;
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const v = (value as Record<string, unknown>)[key];
      if (v !== undefined) out[key] = canonical(v);
    }
    return out;
  }
  return value;
}

export function computeValidationDigest(actionApiName: string, params: Readonly<Record<string, unknown>>): string {
  const { validationDigest: _d, executionMode: _m, ...rest } = params as Record<string, unknown>;
  return createHash("sha256").update(JSON.stringify(canonical({ actionApiName, params: rest }))).digest("hex");
}

function checkValue(name: string, spec: PropSpec, value: unknown, failures: string[]): void {
  const values = spec.array ? value : [value];
  if (spec.array && !Array.isArray(value)) {
    failures.push(`TYPE_MISMATCH: "${name}" must be an array`);
    return;
  }
  for (const v of values as unknown[]) {
    switch (spec.kind) {
      case "string":
        if (typeof v !== "string") failures.push(`TYPE_MISMATCH: "${name}" must be a string`);
        break;
      case "integer":
        if (!Number.isInteger(v)) failures.push(`TYPE_MISMATCH: "${name}" must be an integer`);
        break;
      case "double":
        if (typeof v !== "number" || !Number.isFinite(v)) failures.push(`TYPE_MISMATCH: "${name}" must be a number`);
        break;
      case "boolean":
        if (typeof v !== "boolean") failures.push(`TYPE_MISMATCH: "${name}" must be a boolean`);
        break;
      case "timestamp":
        if (typeof v !== "string" || Number.isNaN(Date.parse(v))) failures.push(`TYPE_MISMATCH: "${name}" must be an ISO timestamp`);
        break;
    }
    if (typeof v === "string") {
      if (spec.enum && !spec.enum.includes(v)) failures.push(`ENUM_VIOLATION: "${name}"="${v}" not in [${spec.enum.join(", ")}]`);
      if (spec.format && !FORMAT_RE[spec.format].test(v)) failures.push(`FORMAT_VIOLATION: "${name}" is not a valid ${spec.format}`);
    }
  }
}

export interface UserRuntimeOptions {
  /** Shared live stores (lets a legacy runtime and this kit operate on the same objects). */
  readonly stores?: ObjectStores;
  /** Resolves cross-app references (e.g. renrakusaki.Person). Missing resolver = shape check only. */
  readonly resolveExternal?: (objectType: string, primaryKey: string) => boolean;
  readonly clock?: () => string;
}

export function createUserRuntime(model: UserModel, options: UserRuntimeOptions = {}) {
  const objectByName = new Map(model.objects.map((o) => [o.apiName, o]));
  const externalNames = new Set(model.externalObjects.map((o) => o.apiName));
  const actionByName = new Map(model.actions.map((a) => [a.apiName, a]));
  const stores: ObjectStores = options.stores ?? {};
  for (const o of model.objects) stores[o.apiName] ??= {};
  const tickets = new Map<string, string>();
  const clock = options.clock ?? (() => new Date().toISOString());

  const view: StoreView = {
    get: (t, pk) => stores[t]?.[pk],
    list: (t) => Object.values(stores[t] ?? {}),
  };

  function refFailures(name: string, spec: PropSpec, value: unknown): string[] {
    if (!spec.ref || value === undefined || value === null || value === "") return [];
    const ids = (Array.isArray(value) ? value : [value]).map(String);
    const out: string[] = [];
    for (const id of ids) {
      if (externalNames.has(spec.ref)) {
        if (options.resolveExternal && !options.resolveExternal(spec.ref, id)) {
          out.push(`DANGLING_REFERENCE: "${name}" -> ${spec.ref}(${id}) not found`);
        }
      } else if (!view.get(spec.ref, id)) {
        out.push(`DANGLING_REFERENCE: "${name}" -> ${spec.ref}(${id}) not found`);
      }
    }
    return out;
  }

  function consentFailures(action: ActionSpec, params: Readonly<Record<string, unknown>>, now: string): string[] {
    const ext = action.externalTransmission;
    if (!ext) return [];
    const scope = evaluateConsentScope({
      reversible: ext.reversible,
      impactScope: "external",
      externalTransmission: true,
      personalData: ext.personalData,
    });
    if (scope !== "explicit-per-action") return [];
    const consentId = params.consentId;
    if (typeof consentId !== "string" || !consentId) {
      return [`CONSENT_REQUIRED (KOTOBA-164): "${action.apiName}" is external transmission; consentScope=${scope} needs a consentId`];
    }
    const grant = view.get("TransmissionConsent", consentId);
    if (!grant) return [`CONSENT_NOT_FOUND (KOTOBA-164): TransmissionConsent(${consentId})`];
    const failures: string[] = [];
    if (grant.state !== "granted") failures.push(`CONSENT_NOT_ACTIVE (KOTOBA-164): state=${String(grant.state)}`);
    if (grant.actionScope !== action.apiName) failures.push(`CONSENT_SCOPE_MISMATCH (KOTOBA-164): grant covers ${String(grant.actionScope)}`);
    if (typeof grant.expiresAt !== "string" || Date.parse(grant.expiresAt) <= Date.parse(now)) {
      failures.push("CONSENT_EXPIRED (KOTOBA-164)");
    }
    const recipients = ext.recipientParams.flatMap((p) => {
      const v = params[p];
      return v === undefined ? [] : (Array.isArray(v) ? v : [v]).map(String);
    });
    if (recipients.length === 0) failures.push("CONSENT_NO_RECIPIENTS: external transmission without recipients");
    if (grant.recipientSetSha256 !== recipientSetDigest(recipients)) {
      failures.push("CONSENT_RECIPIENT_MISMATCH (KOTOBA-164): grant does not cover this exact recipient set");
    }
    return failures;
  }

  function apply(actionApiName: string, mode: ExecutionMode, rawParams: Readonly<Record<string, unknown>>): ActionResult {
    const digest = computeValidationDigest(actionApiName, rawParams);
    const fail = (failures: string[]): ActionResult => ({
      ok: false,
      mode,
      actionApiName,
      validationDigest: digest,
      failures,
      edits: [],
    });
    const action = actionByName.get(actionApiName);
    if (!action) return fail([`UNKNOWN_ACTION: ${actionApiName}`]);
    const object = objectByName.get(action.objectType);
    if (!object) return fail([`UNKNOWN_OBJECT_TYPE: ${action.objectType}`]);
    if (!(EXECUTION_MODES as readonly string[]).includes(mode)) return fail([`UNKNOWN_MODE: ${String(mode)}`]);

    const { validationDigest: providedDigest, executionMode: _m, ...params } = rawParams as Record<string, unknown>;
    const failures = guardFailures(rawParams);
    const now = clock();
    const pk = params[object.primaryKey];
    if (typeof pk !== "string" || !pk.trim()) {
      return fail([...failures, `MISSING_PRIMARY_KEY: "${object.primaryKey}"`]);
    }
    const existing = view.get(object.apiName, pk);
    const allowed = new Set(
      action.kind === "delete"
        ? []
        : action.params ??
            Object.entries(object.properties)
              .filter(([name, spec]) => !spec.system && name !== object.primaryKey)
              .map(([name]) => name),
    );
    for (const key of Object.keys(params)) {
      if (key === object.primaryKey) continue;
      if (!allowed.has(key)) failures.push(`PARAMETER_NOT_ALLOWED: "${key}" is not a parameter of ${action.apiName}`);
    }
    if (action.kind === "create") {
      if (existing) failures.push(`DUPLICATE_PRIMARY_KEY: ${object.apiName}(${pk})`);
    } else {
      if (!existing) failures.push(`OBJECT_NOT_FOUND: ${object.apiName}(${pk})`);
      for (const name of action.requiredParams ?? []) {
        if (params[name] === undefined) failures.push(`MISSING_REQUIRED: "${name}"`);
      }
    }
    for (const [name, value] of Object.entries(params)) {
      const spec = object.properties[name];
      if (!spec || value === undefined || value === null) continue;
      checkValue(name, spec, value, failures);
      failures.push(...refFailures(name, spec, value));
    }
    const ctx: ActionContext = { params, existing, store: view, now };
    const deriveRan = failures.length === 0 && Boolean(action.derive);
    const derived = deriveRan ? action.derive!(ctx) : {};
    for (const [name, value] of Object.entries(derived)) {
      const spec = object.properties[name];
      if (!spec) {
        failures.push(`DERIVED_UNKNOWN_PROPERTY: "${name}"`);
        continue;
      }
      if (value === undefined || value === null) continue;
      checkValue(name, spec, value, failures);
      failures.push(...refFailures(name, spec, value));
    }
    if (action.kind === "create" && (deriveRan || !action.derive)) {
      for (const [name, spec] of Object.entries(object.properties)) {
        if (!spec.required || name === object.primaryKey) continue;
        if (params[name] === undefined && action.set?.[name] === undefined && derived[name] === undefined) {
          failures.push(`MISSING_REQUIRED: "${name}"`);
        }
      }
    }
    if (failures.length === 0 && action.rule) failures.push(...action.rule({ ...ctx, params: { ...derived, ...params } }));
    failures.push(...consentFailures(action, { ...derived, ...rawParams }, now));

    if (mode === "VALIDATE_AND_EXECUTE") {
      if (typeof providedDigest !== "string" || providedDigest !== digest) {
        failures.push("VALIDATION_DIGEST_MISMATCH: execute payload differs from the VALIDATE_ONLY payload");
      } else if (tickets.get(digest) !== actionApiName) {
        failures.push("MISSING_VALIDATE_ONLY_TICKET: run VALIDATE_ONLY before VALIDATE_AND_EXECUTE");
      }
    }
    if (failures.length > 0) return fail(failures);

    if (mode === "VALIDATE_ONLY") {
      tickets.set(digest, actionApiName);
      return { ok: true, mode, actionApiName, validationDigest: digest, failures: [], edits: [] };
    }
    tickets.delete(digest);

    const edits: Array<ActionResult["edits"][number]> = [];
    let record: StoredRecord | undefined;
    if (action.kind === "delete") {
      delete stores[object.apiName][pk];
      edits.push({ type: "deleteObject", objectType: object.apiName, primaryKey: pk });
    } else {
      const timestamps: Record<string, unknown> = {};
      if (object.properties.updatedAt) timestamps.updatedAt = now;
      if (action.kind === "create" && object.properties.createdAt) timestamps.createdAt = now;
      const setValues = Object.fromEntries(Object.entries(action.set ?? {}).map(([k, v]) => [k, v === NOW ? now : v]));
      record = { ...(existing ?? {}), ...derived, ...params, ...setValues, ...timestamps };
      stores[object.apiName][pk] = record;
      edits.push({ type: action.kind === "create" ? "addObject" : "modifyObject", objectType: object.apiName, primaryKey: pk });
    }
    const consentId = rawParams.consentId;
    if (action.externalTransmission && typeof consentId === "string" && stores.TransmissionConsent?.[consentId]) {
      stores.TransmissionConsent[consentId] = { ...stores.TransmissionConsent[consentId], state: "used", updatedAt: now };
      edits.push({ type: "modifyObject", objectType: "TransmissionConsent", primaryKey: consentId });
    }
    if (action.sideEdits) {
      for (const edit of action.sideEdits({ ...ctx, params: { ...derived, ...params }, record: record ?? existing ?? {} })) {
        const target = stores[edit.objectType]?.[edit.primaryKey];
        if (!target) continue;
        if (edit.type === "delete") {
          delete stores[edit.objectType][edit.primaryKey];
          edits.push({ type: "deleteObject", objectType: edit.objectType, primaryKey: edit.primaryKey });
          continue;
        }
        const set = Object.fromEntries(Object.entries(edit.set).map(([k, v]) => [k, v === NOW ? now : v]));
        stores[edit.objectType][edit.primaryKey] = { ...target, ...set, ...(target.updatedAt !== undefined ? { updatedAt: now } : {}) };
        edits.push({ type: "modifyObject", objectType: edit.objectType, primaryKey: edit.primaryKey });
      }
    }
    return { ok: true, mode, actionApiName, validationDigest: digest, failures: [], edits, record };
  }

  /** VALIDATE_ONLY then VALIDATE_AND_EXECUTE with the validated digest. */
  function run(actionApiName: string, params: Readonly<Record<string, unknown>>): ActionResult {
    const dry = apply(actionApiName, "VALIDATE_ONLY", params);
    if (!dry.ok) return dry;
    return apply(actionApiName, "VALIDATE_AND_EXECUTE", { ...params, validationDigest: dry.validationDigest });
  }

  return { model, stores, view, apply, run };
}

export type UserRuntime = ReturnType<typeof createUserRuntime>;

// ---------------------------------------------------------------------------
// Query (Function) execution + Foundry QueryTypeV2 metadata.
// ---------------------------------------------------------------------------
export type QueryImpl = (view: StoreView, params: Readonly<Record<string, unknown>>) => StoredRecord[] | number;

export function executeQuery(
  model: UserModel,
  impls: Readonly<Record<string, QueryImpl>>,
  runtime: UserRuntime,
  apiName: string,
  params: Readonly<Record<string, unknown>>,
): StoredRecord[] | number {
  const spec = model.queries.find((q) => q.apiName === apiName);
  const impl = impls[apiName];
  if (!spec || !impl) throw new Error(`UNKNOWN_QUERY: ${apiName}`);
  for (const [name, p] of Object.entries(spec.parameters)) {
    const v = params[name];
    if (v === undefined) {
      if (p.required) throw new Error(`MISSING_QUERY_PARAMETER: ${apiName}.${name}`);
      continue;
    }
    const okType =
      p.type === "string" ? typeof v === "string" :
      p.type === "timestamp" ? typeof v === "string" && !Number.isNaN(Date.parse(v)) :
      p.type === "integer" ? Number.isInteger(v) : typeof v === "boolean";
    if (!okType) throw new Error(`QUERY_PARAMETER_TYPE: ${apiName}.${name} must be ${p.type}`);
  }
  for (const name of Object.keys(params)) {
    if (!(name in spec.parameters)) throw new Error(`UNKNOWN_QUERY_PARAMETER: ${apiName}.${name}`);
  }
  return impl(runtime.view, params);
}

export function toQueryTypeMetadata(model: UserModel, ontologyRid: string): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const q of model.queries) {
    out[q.apiName] = {
      apiName: q.apiName,
      displayName: q.displayName,
      description: q.description,
      rid: `${ontologyRid.replace("ri.ontology.", "ri.function-registry.")}.query.${q.apiName}`,
      version: q.version,
      parameters: Object.fromEntries(
        Object.entries(q.parameters).map(([name, p]) => [
          name,
          { dataType: p.required ? { type: p.type } : { type: "union", unionTypes: [{ type: p.type }, { type: "null" }] }, description: p.description },
        ]),
      ),
      output: "objectSet" in q.output
        ? { type: "objectSet", objectApiName: q.output.objectSet, objectTypeApiName: q.output.objectSet }
        : { type: q.output.type },
      typeReferences: {},
    };
  }
  return out;
}

/** Deterministic newest-first ordering on a timestamp field, ties broken by primary key. */
export function byNewest(field: string, pk: string) {
  return (a: StoredRecord, b: StoredRecord) =>
    cmpStr(String(b[field] ?? ""), String(a[field] ?? "")) || cmpStr(String(a[pk]), String(b[pk]));
}

function cmpStr(x: string, y: string): number {
  return x < y ? -1 : x > y ? 1 : 0;
}
