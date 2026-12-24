// Renrakusaki (Contacts) user ontology: user data only. Repository-management types live in repo-meta.mts.
// Otehon for shape: Palantir OSDK (@osdk/maker object / link / action types, @osdk/client query types).
import {
  normalizeEmail,
  normalizePhone,
  type ActionContext,
  type ActionSpec,
  type ExternalObjectSpec,
  type LinkSpec,
  type ObjectSpec,
  type QuerySpec,
  type UserModel,
} from "./oac-kit.mts";
import { shareIdempotencyKey } from "./outbox.mts";

const id = { kind: "string", required: true } as const;
const created = { kind: "timestamp", system: true } as const;
const updated = { kind: "timestamp", system: true } as const;

export const ADDRESS_LABELS = ["home", "work", "other"] as const;
export const PHONE_LABELS = ["mobile", "home", "work", "other"] as const;
export const PERSON_STATES = ["active", "merged", "trashed"] as const;
export const GROUP_KINDS = ["system", "user"] as const;
export const CONSENT_STATES = ["granted", "used", "revoked"] as const;
/** sending / delivered / expired are written only by the host outbox (outbox.mts), never by a user action. */
export const SHARE_STATES = ["queued", "sending", "delivered", "expired", "revoked"] as const;

export const OBJECTS: readonly ObjectSpec[] = [
  {
    apiName: "Person",
    displayName: "Person",
    pluralDisplayName: "People",
    description: "A contact the user knows. Canonical Person type for Awai apps: otegami senders/recipients and yotei attendees reference renrakusaki.Person by personId.",
    primaryKey: "personId",
    title: "displayName",
    properties: {
      personId: id,
      displayName: { kind: "string", required: true },
      givenName: { kind: "string" },
      familyName: { kind: "string" },
      nickname: { kind: "string" },
      organizationId: { kind: "string", ref: "Organization" },
      jobTitle: { kind: "string" },
      identityId: { kind: "string", ref: "ContactIdentity", description: "Network identity of this person, if they are on the Awai network." },
      photoFileId: { kind: "string", ref: "hozon.File" },
      notesCid: { kind: "string", format: "cid", description: "Content address of the user's private notes (never inline plaintext)." },
      isStarred: { kind: "boolean" },
      state: { kind: "string", enum: PERSON_STATES, system: true },
      mergedIntoPersonId: { kind: "string", ref: "Person", system: true },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "EmailAddress",
    displayName: "Email Address",
    pluralDisplayName: "Email Addresses",
    description: "An email address belonging to a Person.",
    primaryKey: "emailAddressId",
    title: "address",
    properties: {
      emailAddressId: id,
      personId: { kind: "string", required: true, ref: "Person" },
      address: { kind: "string", required: true, format: "email" },
      label: { kind: "string", required: true, enum: ADDRESS_LABELS },
      isPrimary: { kind: "boolean", required: true },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "PhoneNumber",
    displayName: "Phone Number",
    pluralDisplayName: "Phone Numbers",
    description: "A phone number (E.164) belonging to a Person.",
    primaryKey: "phoneNumberId",
    title: "e164",
    properties: {
      phoneNumberId: id,
      personId: { kind: "string", required: true, ref: "Person" },
      e164: { kind: "string", required: true, format: "e164" },
      label: { kind: "string", required: true, enum: PHONE_LABELS },
      isPrimary: { kind: "boolean", required: true },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "PostalAddress",
    displayName: "Postal Address",
    pluralDisplayName: "Postal Addresses",
    description: "A postal address belonging to a Person.",
    primaryKey: "postalAddressId",
    title: "locality",
    properties: {
      postalAddressId: id,
      personId: { kind: "string", required: true, ref: "Person" },
      streetAddress: { kind: "string" },
      locality: { kind: "string", required: true },
      region: { kind: "string" },
      postalCode: { kind: "string" },
      countryCode: { kind: "string", required: true, format: "iso-country" },
      label: { kind: "string", required: true, enum: ADDRESS_LABELS },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "Organization",
    displayName: "Organization",
    pluralDisplayName: "Organizations",
    description: "A company or organization people belong to.",
    primaryKey: "organizationId",
    title: "name",
    properties: {
      organizationId: id,
      name: { kind: "string", required: true },
      domain: { kind: "string", format: "domain" },
      department: { kind: "string" },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "ContactGroup",
    displayName: "Contact Group",
    pluralDisplayName: "Contact Groups",
    description: "A label / group of contacts (Google Contacts labels). System groups cannot be renamed or deleted.",
    primaryKey: "groupId",
    title: "name",
    properties: {
      groupId: id,
      name: { kind: "string", required: true },
      kind: { kind: "string", required: true, enum: GROUP_KINDS },
      description: { kind: "string" },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "GroupMembership",
    displayName: "Group Membership",
    pluralDisplayName: "Group Memberships",
    description: "Membership of a Person in a ContactGroup (many-to-many join object).",
    primaryKey: "membershipId",
    title: "membershipId",
    properties: {
      membershipId: id,
      groupId: { kind: "string", required: true, ref: "ContactGroup" },
      personId: { kind: "string", required: true, ref: "Person" },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "ContactIdentity",
    displayName: "Contact Identity",
    pluralDisplayName: "Contact Identities",
    description: "A network identity (handle / DID) that participates in follow relationships.",
    primaryKey: "entityId",
    title: "handle",
    properties: {
      entityId: id,
      handle: { kind: "string", required: true },
      did: { kind: "string" },
      registrationTimestamp: { kind: "timestamp", required: true },
      isActive: { kind: "boolean", required: true },
      trustScore: { kind: "double" },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "FollowRelationship",
    displayName: "Follow Relationship",
    pluralDisplayName: "Follow Relationships",
    description: "A directed follow edge between two contact identities.",
    primaryKey: "relationshipId",
    title: "relationshipId",
    properties: {
      relationshipId: id,
      sourceIdentityId: { kind: "string", required: true, ref: "ContactIdentity" },
      targetIdentityId: { kind: "string", required: true, ref: "ContactIdentity" },
      establishedAt: { kind: "timestamp", required: true },
      isRevoked: { kind: "boolean", system: true },
      revokedAt: { kind: "timestamp" },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "TransmissionConsent",
    displayName: "Transmission Consent",
    pluralDisplayName: "Transmission Consents",
    description: "The user's explicit, single-use consent (KOTOBA-164) for one external transmission to an exact recipient set.",
    primaryKey: "consentId",
    title: "consentId",
    properties: {
      consentId: id,
      actionScope: { kind: "string", required: true, enum: ["share-person"] },
      recipientSetSha256: { kind: "string", required: true, format: "sha256" },
      expiresAt: { kind: "timestamp", required: true },
      state: { kind: "string", enum: CONSENT_STATES, system: true },
      createdAt: created,
      updatedAt: updated,
    },
  },
  {
    apiName: "ContactShare",
    displayName: "Contact Share",
    pluralDisplayName: "Contact Shares",
    description: "Sharing a contact card with someone outside (external transmission, consent-gated). The host performs the transfer; the record holds no card content.",
    primaryKey: "shareId",
    title: "shareId",
    properties: {
      shareId: id,
      personId: { kind: "string", required: true, ref: "Person" },
      recipientAddress: { kind: "string", required: true, format: "email" },
      consentId: { kind: "string", required: true, ref: "TransmissionConsent" },
      state: { kind: "string", enum: SHARE_STATES, system: true },
      idempotencyKey: { kind: "string", format: "sha256", system: true, description: "Deterministic per shareId; the host transport dedupes on it." },
      createdAt: created,
      updatedAt: updated,
    },
  },
];

/** Sibling-app types referenced by api name; never copied into this ontology. */
export const EXTERNAL_OBJECTS: readonly ExternalObjectSpec[] = [
  {
    apiName: "hozon.File",
    repo: "network-awai/app-hozon",
    displayName: "File",
    pluralDisplayName: "Files",
    primaryKey: "fileId",
    title: "fileId",
    properties: { fileId: "string" },
    verificationState: "hypothesis",
  },
];

const link = (apiName: string, one: string, many: string, foreignKey: string, oneToManyName: string, manyToOneName: string): LinkSpec => ({
  apiName,
  one,
  many,
  foreignKey,
  oneToManyName,
  manyToOneName,
});

export const LINKS: readonly LinkSpec[] = [
  link("person-email-addresses", "Person", "EmailAddress", "personId", "emailAddresses", "person"),
  link("person-phone-numbers", "Person", "PhoneNumber", "personId", "phoneNumbers", "person"),
  link("person-postal-addresses", "Person", "PostalAddress", "personId", "postalAddresses", "person"),
  link("organization-people", "Organization", "Person", "organizationId", "people", "organization"),
  link("person-group-memberships", "Person", "GroupMembership", "personId", "groupMemberships", "person"),
  link("group-memberships", "ContactGroup", "GroupMembership", "groupId", "memberships", "group"),
  link("identity-people", "ContactIdentity", "Person", "identityId", "people", "identity"),
  link("identity-follows", "ContactIdentity", "FollowRelationship", "sourceIdentityId", "following", "sourceIdentity"),
  link("identity-followers", "ContactIdentity", "FollowRelationship", "targetIdentityId", "followers", "targetIdentity"),
  link("person-merged-into", "Person", "Person", "mergedIntoPersonId", "mergedDuplicates", "mergedInto"),
  link("person-shares", "Person", "ContactShare", "personId", "shares", "person"),
  link("consent-shares", "TransmissionConsent", "ContactShare", "consentId", "shares", "consent"),
  link("file-person-photos", "hozon.File", "Person", "photoFileId", "personPhotos", "photoFile"),
];

// ---------------------------------------------------------------------------
// Validation rules
// ---------------------------------------------------------------------------
const CHILD_TYPES = ["EmailAddress", "PhoneNumber", "PostalAddress", "GroupMembership", "ContactShare"] as const;
const SAFE_EXTERNAL_ID = /^[A-Za-z0-9._:@-]{1,160}$/;

function validPhotoFileId(ctx: ActionContext): string[] {
  const photoFileId = ctx.params.photoFileId;
  if (photoFileId === undefined || photoFileId === null) return [];
  if (typeof photoFileId !== "string" || !SAFE_EXTERNAL_ID.test(photoFileId)) {
    return ['INVALID_PHOTO_FILE_ID: "photoFileId" must be a valid hozon.File primary key or null'];
  }
  return [];
}

function activePerson(ctx: ActionContext, personId: unknown, field = "personId"): string[] {
  const p = ctx.store.get("Person", String(personId ?? ""));
  if (!p) return [];
  return p.state === "active" ? [] : [`PERSON_NOT_ACTIVE: "${field}" Person(${String(personId)}) is ${String(p.state)}`];
}

function uniqueAddress(ctx: ActionContext): string[] {
  const address = ctx.params.address ?? ctx.existing?.address;
  const personId = ctx.params.personId ?? ctx.existing?.personId;
  if (typeof address !== "string") return [];
  const dup = ctx.store
    .list("EmailAddress")
    .find((e) => e.personId === personId && normalizeEmail(String(e.address)) === normalizeEmail(address) && e.emailAddressId !== ctx.params.emailAddressId);
  return dup ? [`DUPLICATE_EMAIL_FOR_PERSON: ${normalizeEmail(address)}`] : [];
}

function uniquePhone(ctx: ActionContext): string[] {
  const e164 = ctx.params.e164 ?? ctx.existing?.e164;
  const personId = ctx.params.personId ?? ctx.existing?.personId;
  if (typeof e164 !== "string") return [];
  const dup = ctx.store
    .list("PhoneNumber")
    .find((p) => p.personId === personId && normalizePhone(String(p.e164)) === normalizePhone(e164) && p.phoneNumberId !== ctx.params.phoneNumberId);
  return dup ? [`DUPLICATE_PHONE_FOR_PERSON: ${normalizePhone(e164)}`] : [];
}

function notSystemGroup(ctx: ActionContext): string[] {
  return ctx.existing?.kind === "system" ? [`SYSTEM_GROUP_IMMUTABLE: ContactGroup(${String(ctx.params.groupId)})`] : [];
}

function noDependents(objectType: string, fk: string, ownerPk: string, label: string) {
  return (ctx: ActionContext): string[] => {
    const self = ctx.params[ownerPk];
    const n = ctx.store.list(objectType).filter((r) => r[fk] === self).length;
    return n > 0 ? [`HAS_DEPENDENTS: ${label}(${String(self)}) still referenced by ${n} ${objectType}`] : [];
  };
}

const crud = (
  objectType: string,
  noun: string,
  opts: { createRule?: ActionSpec["rule"]; updateRule?: ActionSpec["rule"]; deleteRule?: ActionSpec["rule"]; updatable?: readonly string[]; createSet?: Record<string, unknown> } = {},
): ActionSpec[] => [
  {
    apiName: `create-${noun}`,
    displayName: `Create ${objectType}`,
    description: `Create a ${objectType}.`,
    kind: "create",
    objectType,
    set: opts.createSet,
    rule: opts.createRule,
  },
  {
    apiName: `update-${noun}`,
    displayName: `Update ${objectType}`,
    description: `Change a ${objectType}.`,
    kind: "modify",
    objectType,
    params: opts.updatable,
    rule: opts.updateRule,
  },
  {
    apiName: `delete-${noun}`,
    displayName: `Delete ${objectType}`,
    description: `Delete a ${objectType}.`,
    kind: "delete",
    objectType,
    rule: opts.deleteRule,
  },
];

export const ACTIONS: readonly ActionSpec[] = [
  ...crud("Person", "person", {
    createSet: { state: "active" },
    createRule: (ctx) => validPhotoFileId(ctx),
    updatable: ["displayName", "givenName", "familyName", "nickname", "organizationId", "jobTitle", "identityId", "photoFileId", "notesCid", "isStarred"],
    updateRule: (ctx) => [...activePerson(ctx, ctx.params.personId), ...validPhotoFileId(ctx)],
    deleteRule: (ctx) => {
      const pid = ctx.params.personId;
      const n = CHILD_TYPES.reduce((acc, t) => acc + ctx.store.list(t).filter((r) => r.personId === pid).length, 0);
      return n > 0 ? [`HAS_DEPENDENTS: Person(${String(pid)}) still owns ${n} contact details; trash or merge instead`] : [];
    },
  }),
  {
    apiName: "trash-person",
    displayName: "Trash Person",
    description: "Move a contact to the trash (reversible with restore-person).",
    kind: "modify",
    objectType: "Person",
    params: [],
    set: { state: "trashed" },
    rule: (ctx) => activePerson(ctx, ctx.params.personId),
  },
  {
    apiName: "restore-person",
    displayName: "Restore Person",
    description: "Restore a trashed contact.",
    kind: "modify",
    objectType: "Person",
    params: [],
    set: { state: "active" },
    rule: (ctx) => (ctx.existing?.state === "trashed" ? [] : ["NOT_TRASHED: only trashed people can be restored"]),
  },
  {
    apiName: "merge-persons",
    displayName: "Merge Duplicate People",
    description: "Merge a duplicate Person into a surviving Person: moves every email, phone, postal address, group membership and share, then marks the duplicate merged.",
    kind: "modify",
    objectType: "Person",
    params: ["mergedIntoPersonId"],
    requiredParams: ["mergedIntoPersonId"],
    set: { state: "merged" },
    rule: (ctx) => {
      const target = ctx.params.mergedIntoPersonId;
      if (target === ctx.params.personId) return ["MERGE_SELF: cannot merge a person into itself"];
      return [...activePerson(ctx, ctx.params.personId), ...activePerson(ctx, target, "mergedIntoPersonId")];
    },
    sideEdits: (ctx) => {
      const from = ctx.params.personId;
      const to = String(ctx.params.mergedIntoPersonId);
      const targetGroups = new Set(ctx.store.list("GroupMembership").filter((m) => m.personId === to).map((m) => m.groupId));
      const targetEmails = new Set(
        ctx.store.list("EmailAddress").filter((r) => r.personId === to).map((r) => normalizeEmail(String(r.address))),
      );
      const targetPhones = new Set(
        ctx.store.list("PhoneNumber").filter((r) => r.personId === to).map((r) => normalizePhone(String(r.e164))),
      );
      return CHILD_TYPES.flatMap((t) =>
        ctx.store
          .list(t)
          .filter((r) => r.personId === from)
          .filter((r) => !(t === "GroupMembership" && targetGroups.has(r.groupId)))
          .filter((r) => !(t === "EmailAddress" && targetEmails.has(normalizeEmail(String(r.address)))))
          .filter((r) => !(t === "PhoneNumber" && targetPhones.has(normalizePhone(String(r.e164)))))
          .map((r) => {
            const pkName = OBJECTS.find((o) => o.apiName === t)!.primaryKey;
            return { type: "modify" as const, objectType: t, primaryKey: String(r[pkName]), set: { personId: to } };
          }),
      );
    },
  },
  ...crud("EmailAddress", "email-address", {
    createRule: (ctx) => [...activePerson(ctx, ctx.params.personId), ...uniqueAddress(ctx)],
    updatable: ["address", "label", "isPrimary"],
    updateRule: uniqueAddress,
  }),
  ...crud("PhoneNumber", "phone-number", {
    createRule: (ctx) => [...activePerson(ctx, ctx.params.personId), ...uniquePhone(ctx)],
    updatable: ["e164", "label", "isPrimary"],
    updateRule: uniquePhone,
  }),
  ...crud("PostalAddress", "postal-address", {
    createRule: (ctx) => activePerson(ctx, ctx.params.personId),
    updatable: ["streetAddress", "locality", "region", "postalCode", "countryCode", "label"],
  }),
  ...crud("Organization", "organization", {
    updatable: ["name", "domain", "department"],
    deleteRule: noDependents("Person", "organizationId", "organizationId", "Organization"),
  }),
  ...crud("ContactGroup", "contact-group", {
    createRule: (ctx) => (ctx.params.kind === "system" ? ["SYSTEM_GROUP_RESERVED: system groups are provisioned by the app"] : []),
    updatable: ["name", "description"],
    updateRule: notSystemGroup,
    deleteRule: (ctx) => [...notSystemGroup(ctx), ...noDependents("GroupMembership", "groupId", "groupId", "ContactGroup")(ctx)],
  }),
  {
    apiName: "add-person-to-group",
    displayName: "Add Person to Group",
    description: "Add a Person to a ContactGroup.",
    kind: "create",
    objectType: "GroupMembership",
    rule: (ctx) => {
      const dup = ctx.store.list("GroupMembership").some((m) => m.groupId === ctx.params.groupId && m.personId === ctx.params.personId);
      return [...activePerson(ctx, ctx.params.personId), ...(dup ? ["ALREADY_MEMBER: person is already in this group"] : [])];
    },
  },
  {
    apiName: "remove-person-from-group",
    displayName: "Remove Person from Group",
    description: "Remove a Person from a ContactGroup.",
    kind: "delete",
    objectType: "GroupMembership",
  },
  ...crud("ContactIdentity", "contact-identity", {
    updatable: ["handle", "did", "isActive", "trustScore"],
    deleteRule: (ctx) => {
      const eid = ctx.params.entityId;
      const n = ctx.store.list("FollowRelationship").filter((f) => f.sourceIdentityId === eid || f.targetIdentityId === eid).length;
      return n > 0 ? [`HAS_DEPENDENTS: ContactIdentity(${String(eid)}) has ${n} follow relationships`] : [];
    },
  }),
  {
    apiName: "follow-identity",
    displayName: "Follow Identity",
    description: "Create a directed follow edge between two contact identities.",
    kind: "create",
    objectType: "FollowRelationship",
    params: ["sourceIdentityId", "targetIdentityId", "establishedAt"],
    set: { isRevoked: false },
    rule: (ctx) => {
      if (ctx.params.sourceIdentityId === ctx.params.targetIdentityId) return ["FOLLOW_SELF: an identity cannot follow itself"];
      const dup = ctx.store
        .list("FollowRelationship")
        .some((f) => f.sourceIdentityId === ctx.params.sourceIdentityId && f.targetIdentityId === ctx.params.targetIdentityId && f.isRevoked !== true);
      return dup ? ["ALREADY_FOLLOWING: active follow edge exists"] : [];
    },
  },
  {
    apiName: "revoke-follow-relationship",
    displayName: "Revoke Follow Relationship",
    description: "Revoke an existing follow relationship, recording the revocation time.",
    kind: "modify",
    objectType: "FollowRelationship",
    params: ["revokedAt"],
    requiredParams: ["revokedAt"],
    set: { isRevoked: true },
    rule: (ctx) => (ctx.existing?.isRevoked === true ? ["ALREADY_REVOKED"] : []),
  },
  {
    apiName: "delete-follow-relationship",
    displayName: "Delete Follow Relationship",
    description: "Delete a follow relationship record.",
    kind: "delete",
    objectType: "FollowRelationship",
  },
  {
    apiName: "grant-transmission-consent",
    displayName: "Grant Transmission Consent",
    description: "Record the user's explicit single-use consent for one external transmission to an exact recipient set (KOTOBA-164).",
    kind: "create",
    objectType: "TransmissionConsent",
    set: { state: "granted" },
    rule: (ctx) => (Date.parse(String(ctx.params.expiresAt)) <= Date.parse(ctx.now) ? ["CONSENT_ALREADY_EXPIRED"] : []),
  },
  {
    apiName: "revoke-transmission-consent",
    displayName: "Revoke Transmission Consent",
    description: "Withdraw an unused transmission consent.",
    kind: "modify",
    objectType: "TransmissionConsent",
    params: [],
    set: { state: "revoked" },
    rule: (ctx) => (ctx.existing?.state === "granted" ? [] : [`CONSENT_NOT_ACTIVE: state=${String(ctx.existing?.state)}`]),
  },
  {
    apiName: "share-person",
    displayName: "Share Contact",
    description: "Queue sharing a contact card with an outside recipient. External transmission: requires a matching, unexpired, single-use TransmissionConsent.",
    kind: "create",
    objectType: "ContactShare",
    set: { state: "queued" },
    derive: (ctx) => ({ idempotencyKey: shareIdempotencyKey(String(ctx.params.shareId)) }),
    externalTransmission: { recipientParams: ["recipientAddress"], reversible: false, personalData: true },
    rule: (ctx) => activePerson(ctx, ctx.params.personId),
  },
  {
    apiName: "revoke-contact-share",
    displayName: "Revoke Contact Share",
    description: "Revoke a queued contact share before the host transfers it.",
    kind: "modify",
    objectType: "ContactShare",
    params: [],
    set: { state: "revoked" },
    rule: (ctx) => (ctx.existing?.state === "queued" ? [] : ["SHARE_NOT_QUEUED"]),
  },
];

export const QUERIES: readonly QuerySpec[] = [
  {
    apiName: "findPersonByEmail",
    displayName: "Find Person by Email",
    description: "Active people owning an email address (case-insensitive).",
    version: "1.0.0",
    parameters: { address: { type: "string", required: true, description: "Email address" } },
    output: { objectSet: "Person" },
  },
  {
    apiName: "findPersonByPhone",
    displayName: "Find Person by Phone",
    description: "Active people owning a phone number (formatting-insensitive E.164 match).",
    version: "1.0.0",
    parameters: { phone: { type: "string", required: true, description: "Phone number in any common format" } },
    output: { objectSet: "Person" },
  },
  {
    apiName: "membersOfGroup",
    displayName: "Members of Group",
    description: "Active people in a contact group, ordered by display name.",
    version: "1.0.0",
    parameters: { groupId: { type: "string", required: true, description: "ContactGroup primary key" } },
    output: { objectSet: "Person" },
  },
  {
    apiName: "possibleDuplicates",
    displayName: "Possible Duplicates",
    description: "Other active people that share a normalized email, phone, or display name with the given person (merge candidates).",
    version: "1.0.0",
    parameters: { personId: { type: "string", required: true, description: "Person primary key" } },
    output: { objectSet: "Person" },
  },
];

export const USER_MODEL: UserModel = {
  namespace: "renrakusaki",
  objects: OBJECTS,
  externalObjects: EXTERNAL_OBJECTS,
  links: LINKS,
  actions: ACTIONS,
  queries: QUERIES,
};
