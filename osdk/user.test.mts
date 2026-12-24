// Every user action and every query type (Function) has a test. Synthetic data only (RFC 2606 domains, 555-01xx phones).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateConsentScope, isSyntheticEmail, isSyntheticPhone, recipientSetDigest } from "./oac-kit.mts";
import { createContactsRuntime } from "./runtime.mts";
import { USER_MODEL } from "./user-model.mts";

const NOW = "2026-12-16T09:00:00.000Z";
const LATER = "2026-12-16T10:00:00.000Z";

type Rt = ReturnType<typeof createContactsRuntime>;

function ok(rt: Rt, action: string, params: Record<string, unknown>) {
  const r = rt.run(action, params);
  assert.equal(r.ok, true, `${action}: ${r.failures.join("; ")}`);
  return r;
}

function rejects(rt: Rt, action: string, params: Record<string, unknown>, code: RegExp) {
  const r = rt.run(action, params);
  assert.equal(r.ok, false, `${action} should be rejected`);
  assert.ok(r.failures.some((f) => code.test(f)), `${action}: expected ${code} in ${r.failures.join("; ")}`);
}

/** Synthetic world: two people that are duplicates, one org, one group. */
function world(): Rt {
  const rt = createContactsRuntime({ clock: () => NOW, resolveExternal: (t, pk) => t === "hozon.File" && pk.startsWith("file-") });
  ok(rt, "create-organization", { organizationId: "org-1", name: "Example Corp", domain: "example.com" });
  ok(rt, "create-person", { personId: "p-alice", displayName: "Alice Example", organizationId: "org-1" });
  ok(rt, "create-person", { personId: "p-alice2", displayName: "alice  example" });
  ok(rt, "create-person", { personId: "p-bob", displayName: "Bob Example" });
  ok(rt, "create-email-address", { emailAddressId: "e-1", personId: "p-alice", address: "alice@example.com", label: "work", isPrimary: true });
  ok(rt, "create-email-address", { emailAddressId: "e-2", personId: "p-alice2", address: "ALICE@example.com", label: "home", isPrimary: true });
  ok(rt, "create-phone-number", { phoneNumberId: "ph-1", personId: "p-bob", e164: "+12025550123", label: "mobile", isPrimary: true });
  ok(rt, "create-contact-group", { groupId: "g-friends", name: "Friends", kind: "user" });
  ok(rt, "add-person-to-group", { membershipId: "m-1", groupId: "g-friends", personId: "p-alice" });
  ok(rt, "add-person-to-group", { membershipId: "m-2", groupId: "g-friends", personId: "p-bob" });
  return rt;
}

function systemGroup(rt: Rt) {
  rt.stores.ContactGroup["g-system"] = { groupId: "g-system", name: "My Contacts", kind: "system", createdAt: NOW, updatedAt: NOW };
}

function identities(rt: Rt) {
  ok(rt, "create-contact-identity", { entityId: "id-a", handle: "alice.example", registrationTimestamp: NOW, isActive: true });
  ok(rt, "create-contact-identity", { entityId: "id-b", handle: "bob.example", registrationTimestamp: NOW, isActive: true });
}

function consent(rt: Rt, id: string, recipients: string[], scope = "share-person", expiresAt = LATER) {
  ok(rt, "grant-transmission-consent", { consentId: id, actionScope: scope, recipientSetSha256: recipientSetDigest(recipients), expiresAt });
}

const ACTION_CASES: Record<string, () => void> = {
  "create-person": () => {
    const rt = world();
    assert.equal(rt.view.get("Person", "p-alice")?.state, "active");
    assert.equal(rt.view.get("Person", "p-alice")?.createdAt, NOW);
    rejects(rt, "create-person", { personId: "p-alice", displayName: "Again" }, /DUPLICATE_PRIMARY_KEY/);
    rejects(rt, "create-person", { personId: "p-x" }, /MISSING_REQUIRED: "displayName"/);
    rejects(rt, "create-person", { personId: "p-y", displayName: "Y", organizationId: "org-missing" }, /DANGLING_REFERENCE/);
    rejects(rt, "create-person", { personId: "p-z", displayName: "Z", state: "merged" }, /PARAMETER_NOT_ALLOWED/);
    ok(rt, "create-person", { personId: "p-photo", displayName: "Photo", photoFileId: "file-1" });
    rejects(rt, "create-person", { personId: "p-photo2", displayName: "Photo", photoFileId: "nope" }, /hozon\.File/);
  },
  "update-person": () => {
    const rt = world();
    ok(rt, "update-person", { personId: "p-bob", jobTitle: "Engineer", isStarred: true });
    assert.equal(rt.view.get("Person", "p-bob")?.jobTitle, "Engineer");
    rejects(rt, "update-person", { personId: "p-missing", jobTitle: "x" }, /OBJECT_NOT_FOUND/);
    rejects(rt, "update-person", { personId: "p-bob", isStarred: "yes" }, /TYPE_MISMATCH/);

    ok(rt, "update-person", { personId: "p-bob", photoFileId: "file-2" });
    assert.equal(rt.view.get("Person", "p-bob")?.photoFileId, "file-2");
    rejects(rt, "update-person", { personId: "p-bob", photoFileId: "nope" }, /DANGLING_REFERENCE.*hozon\.File/);
    assert.equal(rt.view.get("Person", "p-bob")?.photoFileId, "file-2");
    rejects(rt, "update-person", { personId: "p-bob", photoFileId: "" }, /INVALID_PHOTO_FILE_ID/);
    rejects(rt, "update-person", { personId: "p-bob", photoFileId: "../bad" }, /DANGLING_REFERENCE|INVALID_PHOTO_FILE_ID/);
    ok(rt, "update-person", { personId: "p-bob", photoFileId: null });
    assert.equal(rt.view.get("Person", "p-bob")?.photoFileId, null);

    const rtClosed = createContactsRuntime({ clock: () => NOW, resolveExternal: () => false });
    ok(rtClosed, "create-person", { personId: "p-closed", displayName: "Closed Bridge" });
    rejects(rtClosed, "update-person", { personId: "p-closed", photoFileId: "file-1" }, /DANGLING_REFERENCE.*hozon\.File/);
    rtClosed.stores.Person["p-closed"].photoFileId = "file-legacy";
    ok(rtClosed, "update-person", { personId: "p-closed", photoFileId: null });
    assert.equal(rtClosed.view.get("Person", "p-closed")?.photoFileId, null);
  },
  "delete-person": () => {
    const rt = world();
    rejects(rt, "delete-person", { personId: "p-alice" }, /HAS_DEPENDENTS/);
    ok(rt, "create-person", { personId: "p-temp", displayName: "Temp" });
    ok(rt, "delete-person", { personId: "p-temp" });
    assert.equal(rt.view.get("Person", "p-temp"), undefined);
  },
  "trash-person": () => {
    const rt = world();
    ok(rt, "trash-person", { personId: "p-bob" });
    assert.equal(rt.view.get("Person", "p-bob")?.state, "trashed");
    rejects(rt, "trash-person", { personId: "p-bob" }, /PERSON_NOT_ACTIVE/);
  },
  "restore-person": () => {
    const rt = world();
    rejects(rt, "restore-person", { personId: "p-bob" }, /NOT_TRASHED/);
    ok(rt, "trash-person", { personId: "p-bob" });
    ok(rt, "restore-person", { personId: "p-bob" });
    assert.equal(rt.view.get("Person", "p-bob")?.state, "active");
  },
  "merge-persons": () => {
    const rt = world();
    ok(rt, "add-person-to-group", { membershipId: "m-3", groupId: "g-friends", personId: "p-alice2" });
    ok(rt, "create-phone-number", { phoneNumberId: "ph-alice", personId: "p-alice", e164: "+12025550124", label: "mobile", isPrimary: true });
    ok(rt, "create-phone-number", { phoneNumberId: "ph-alice2", personId: "p-alice2", e164: "+12025550124", label: "mobile", isPrimary: true });
    ok(rt, "create-phone-number", { phoneNumberId: "ph-alice2-b", personId: "p-alice2", e164: "+12025550125", label: "mobile", isPrimary: false });
    const r = ok(rt, "merge-persons", { personId: "p-alice2", mergedIntoPersonId: "p-alice" });
    assert.equal(rt.view.get("Person", "p-alice2")?.state, "merged");
    assert.equal(rt.view.get("Person", "p-alice2")?.mergedIntoPersonId, "p-alice");
    assert.equal(rt.view.get("EmailAddress", "e-2")?.personId, "p-alice2", "duplicate normalized email is not re-pointed to the survivor");
    assert.equal(rt.view.get("PhoneNumber", "ph-alice2")?.personId, "p-alice2", "duplicate normalized phone is not re-pointed to the survivor");
    assert.equal(rt.view.get("PhoneNumber", "ph-alice2-b")?.personId, "p-alice", "non-duplicate phone still moves to the survivor");
    assert.equal(rt.view.list("PhoneNumber").filter((p) => p.personId === "p-alice" && p.e164 === "+12025550124").length, 1, "exactly one shared phone remains on the survivor");
    assert.equal(rt.view.list("EmailAddress").filter((e) => e.personId === "p-alice" && String(e.address).toLowerCase() === "alice@example.com").length, 1, "exactly one shared email remains on the survivor");
    assert.equal(rt.view.get("GroupMembership", "m-3")?.personId, "p-alice2", "duplicate membership is not re-pointed");
    assert.ok(r.edits.some((e) => e.objectType === "PhoneNumber" && e.primaryKey === "ph-alice2-b"));
    assert.ok(!r.edits.some((e) => e.objectType === "EmailAddress" && e.primaryKey === "e-2"));
    assert.ok(!r.edits.some((e) => e.objectType === "PhoneNumber" && e.primaryKey === "ph-alice2"));
    rejects(rt, "merge-persons", { personId: "p-bob", mergedIntoPersonId: "p-bob" }, /MERGE_SELF/);
    rejects(rt, "merge-persons", { personId: "p-bob", mergedIntoPersonId: "p-alice2" }, /PERSON_NOT_ACTIVE/);
    rejects(rt, "merge-persons", { personId: "p-bob" }, /MISSING_REQUIRED/);
  },
  "create-email-address": () => {
    const rt = world();
    rejects(rt, "create-email-address", { emailAddressId: "e-3", personId: "p-alice", address: "Alice@Example.com", label: "other", isPrimary: false }, /DUPLICATE_EMAIL_FOR_PERSON/);
    rejects(rt, "create-email-address", { emailAddressId: "e-4", personId: "p-bob", address: "not-an-email", label: "other", isPrimary: false }, /FORMAT_VIOLATION/);
    rejects(rt, "create-email-address", { emailAddressId: "e-5", personId: "p-bob", address: "bob@example.com", label: "school", isPrimary: false }, /ENUM_VIOLATION/);
    ok(rt, "create-email-address", { emailAddressId: "e-6", personId: "p-bob", address: "bob@example.com", label: "home", isPrimary: true });
  },
  "update-email-address": () => {
    const rt = world();
    ok(rt, "update-email-address", { emailAddressId: "e-1", label: "home" });
    assert.equal(rt.view.get("EmailAddress", "e-1")?.label, "home");
    rejects(rt, "update-email-address", { emailAddressId: "e-1", personId: "p-bob" }, /PARAMETER_NOT_ALLOWED/);
  },
  "delete-email-address": () => {
    const rt = world();
    ok(rt, "delete-email-address", { emailAddressId: "e-1" });
    rejects(rt, "delete-email-address", { emailAddressId: "e-1" }, /OBJECT_NOT_FOUND/);
  },
  "create-phone-number": () => {
    const rt = world();
    rejects(rt, "create-phone-number", { phoneNumberId: "ph-2", personId: "p-bob", e164: "202-555-0123", label: "work", isPrimary: false }, /FORMAT_VIOLATION/);
    rejects(rt, "create-phone-number", { phoneNumberId: "ph-3", personId: "p-bob", e164: "+12025550123", label: "work", isPrimary: false }, /DUPLICATE_PHONE_FOR_PERSON/);
    ok(rt, "create-phone-number", { phoneNumberId: "ph-4", personId: "p-alice", e164: "+12025550124", label: "work", isPrimary: true });
  },
  "update-phone-number": () => {
    const rt = world();
    ok(rt, "update-phone-number", { phoneNumberId: "ph-1", e164: "+12025550125" });
    assert.equal(rt.view.get("PhoneNumber", "ph-1")?.e164, "+12025550125");
  },
  "delete-phone-number": () => {
    const rt = world();
    ok(rt, "delete-phone-number", { phoneNumberId: "ph-1" });
    assert.equal(rt.view.list("PhoneNumber").length, 0);
  },
  "create-postal-address": () => {
    const rt = world();
    ok(rt, "create-postal-address", { postalAddressId: "a-1", personId: "p-bob", locality: "Example City", countryCode: "US", label: "home" });
    rejects(rt, "create-postal-address", { postalAddressId: "a-2", personId: "p-bob", locality: "X", countryCode: "usa", label: "home" }, /FORMAT_VIOLATION/);
  },
  "update-postal-address": () => {
    const rt = world();
    ok(rt, "create-postal-address", { postalAddressId: "a-1", personId: "p-bob", locality: "Example City", countryCode: "US", label: "home" });
    ok(rt, "update-postal-address", { postalAddressId: "a-1", postalCode: "00000" });
    assert.equal(rt.view.get("PostalAddress", "a-1")?.postalCode, "00000");
  },
  "delete-postal-address": () => {
    const rt = world();
    ok(rt, "create-postal-address", { postalAddressId: "a-1", personId: "p-bob", locality: "Example City", countryCode: "US", label: "home" });
    ok(rt, "delete-postal-address", { postalAddressId: "a-1" });
  },
  "create-organization": () => {
    const rt = world();
    rejects(rt, "create-organization", { organizationId: "org-2", name: "Bad", domain: "Not A Domain" }, /FORMAT_VIOLATION/);
    assert.equal(rt.view.get("Organization", "org-1")?.name, "Example Corp");
  },
  "update-organization": () => {
    const rt = world();
    ok(rt, "update-organization", { organizationId: "org-1", department: "Research" });
  },
  "delete-organization": () => {
    const rt = world();
    rejects(rt, "delete-organization", { organizationId: "org-1" }, /HAS_DEPENDENTS/);
    ok(rt, "update-person", { personId: "p-alice", organizationId: undefined });
    ok(rt, "delete-organization", { organizationId: "org-1" });
  },
  "create-contact-group": () => {
    const rt = world();
    rejects(rt, "create-contact-group", { groupId: "g-sys", name: "Sys", kind: "system" }, /SYSTEM_GROUP_RESERVED/);
  },
  "update-contact-group": () => {
    const rt = world();
    systemGroup(rt);
    ok(rt, "update-contact-group", { groupId: "g-friends", name: "Close friends" });
    rejects(rt, "update-contact-group", { groupId: "g-system", name: "Renamed" }, /SYSTEM_GROUP_IMMUTABLE/);
  },
  "delete-contact-group": () => {
    const rt = world();
    systemGroup(rt);
    rejects(rt, "delete-contact-group", { groupId: "g-system" }, /SYSTEM_GROUP_IMMUTABLE/);
    rejects(rt, "delete-contact-group", { groupId: "g-friends" }, /HAS_DEPENDENTS/);
    ok(rt, "create-contact-group", { groupId: "g-empty", name: "Empty", kind: "user" });
    ok(rt, "delete-contact-group", { groupId: "g-empty" });
  },
  "add-person-to-group": () => {
    const rt = world();
    rejects(rt, "add-person-to-group", { membershipId: "m-9", groupId: "g-friends", personId: "p-alice" }, /ALREADY_MEMBER/);
    rejects(rt, "add-person-to-group", { membershipId: "m-10", groupId: "g-missing", personId: "p-alice" }, /DANGLING_REFERENCE/);
  },
  "remove-person-from-group": () => {
    const rt = world();
    ok(rt, "remove-person-from-group", { membershipId: "m-1" });
    assert.equal(rt.view.get("GroupMembership", "m-1"), undefined);
  },
  "create-contact-identity": () => {
    const rt = world();
    identities(rt);
    rejects(rt, "create-contact-identity", { entityId: "id-c", handle: "c", registrationTimestamp: "yesterday", isActive: true }, /TYPE_MISMATCH/);
  },
  "update-contact-identity": () => {
    const rt = world();
    identities(rt);
    ok(rt, "update-contact-identity", { entityId: "id-a", isActive: false });
    assert.equal(rt.view.get("ContactIdentity", "id-a")?.isActive, false);
  },
  "delete-contact-identity": () => {
    const rt = world();
    identities(rt);
    ok(rt, "follow-identity", { relationshipId: "f-1", sourceIdentityId: "id-a", targetIdentityId: "id-b", establishedAt: NOW });
    rejects(rt, "delete-contact-identity", { entityId: "id-a" }, /HAS_DEPENDENTS/);
    ok(rt, "delete-follow-relationship", { relationshipId: "f-1" });
    ok(rt, "delete-contact-identity", { entityId: "id-a" });
  },
  "follow-identity": () => {
    const rt = world();
    identities(rt);
    ok(rt, "follow-identity", { relationshipId: "f-1", sourceIdentityId: "id-a", targetIdentityId: "id-b", establishedAt: NOW });
    assert.equal(rt.view.get("FollowRelationship", "f-1")?.isRevoked, false);
    rejects(rt, "follow-identity", { relationshipId: "f-2", sourceIdentityId: "id-a", targetIdentityId: "id-b", establishedAt: NOW }, /ALREADY_FOLLOWING/);
    rejects(rt, "follow-identity", { relationshipId: "f-3", sourceIdentityId: "id-a", targetIdentityId: "id-a", establishedAt: NOW }, /FOLLOW_SELF/);
  },
  "revoke-follow-relationship": () => {
    const rt = world();
    identities(rt);
    ok(rt, "follow-identity", { relationshipId: "f-1", sourceIdentityId: "id-a", targetIdentityId: "id-b", establishedAt: NOW });
    ok(rt, "revoke-follow-relationship", { relationshipId: "f-1", revokedAt: LATER });
    assert.equal(rt.view.get("FollowRelationship", "f-1")?.isRevoked, true);
    rejects(rt, "revoke-follow-relationship", { relationshipId: "f-1", revokedAt: LATER }, /ALREADY_REVOKED/);
  },
  "delete-follow-relationship": () => {
    const rt = world();
    identities(rt);
    ok(rt, "follow-identity", { relationshipId: "f-1", sourceIdentityId: "id-a", targetIdentityId: "id-b", establishedAt: NOW });
    ok(rt, "delete-follow-relationship", { relationshipId: "f-1" });
  },
  "grant-transmission-consent": () => {
    const rt = world();
    consent(rt, "c-1", ["carol@example.org"]);
    assert.equal(rt.view.get("TransmissionConsent", "c-1")?.state, "granted");
    rejects(rt, "grant-transmission-consent", { consentId: "c-2", actionScope: "share-person", recipientSetSha256: "a".repeat(64), expiresAt: "2026-12-15T00:00:00.000Z" }, /CONSENT_ALREADY_EXPIRED/);
  },
  "revoke-transmission-consent": () => {
    const rt = world();
    consent(rt, "c-1", ["carol@example.org"]);
    ok(rt, "revoke-transmission-consent", { consentId: "c-1" });
    rejects(rt, "revoke-transmission-consent", { consentId: "c-1" }, /CONSENT_NOT_ACTIVE/);
  },
  "share-person": () => {
    const rt = world();
    const share = { shareId: "s-1", personId: "p-bob", recipientAddress: "carol@example.org", consentId: "c-1" };
    rejects(rt, "share-person", share, /CONSENT_NOT_FOUND/);
    consent(rt, "c-1", ["dave@example.org"]);
    rejects(rt, "share-person", share, /CONSENT_RECIPIENT_MISMATCH/);
    consent(rt, "c-2", ["carol@example.org"]);
    ok(rt, "share-person", { ...share, consentId: "c-2" });
    assert.equal(rt.view.get("ContactShare", "s-1")?.state, "queued");
    assert.equal(rt.view.get("TransmissionConsent", "c-2")?.state, "used", "consent is single-use");
    rejects(rt, "share-person", { ...share, shareId: "s-2", consentId: "c-2" }, /CONSENT_NOT_ACTIVE/);
    const { consentId: _drop, ...noConsent } = share;
    rejects(rt, "share-person", { ...noConsent, shareId: "s-3" }, /MISSING_REQUIRED: "consentId"|CONSENT_REQUIRED/);
  },
  "revoke-contact-share": () => {
    const rt = world();
    consent(rt, "c-1", ["carol@example.org"]);
    ok(rt, "share-person", { shareId: "s-1", personId: "p-bob", recipientAddress: "carol@example.org", consentId: "c-1" });
    ok(rt, "revoke-contact-share", { shareId: "s-1" });
    rejects(rt, "revoke-contact-share", { shareId: "s-1" }, /SHARE_NOT_QUEUED/);
  },
};

const QUERY_CASES: Record<string, () => void> = {
  findPersonByEmail: () => {
    const rt = world();
    const hits = rt.query("findPersonByEmail", { address: " Alice@EXAMPLE.com " }) as Array<Record<string, unknown>>;
    assert.deepEqual(hits.map((p) => p.personId), ["p-alice", "p-alice2"]);
    ok(rt, "trash-person", { personId: "p-alice2" });
    assert.deepEqual((rt.query("findPersonByEmail", { address: "alice@example.com" }) as Array<Record<string, unknown>>).map((p) => p.personId), ["p-alice"]);
    assert.deepEqual(rt.query("findPersonByEmail", { address: "nobody@example.com" }), []);
    assert.throws(() => rt.query("findPersonByEmail", {}), /MISSING_QUERY_PARAMETER/);
  },
  findPersonByPhone: () => {
    const rt = world();
    const hits = rt.query("findPersonByPhone", { phone: "+1 (202) 555-0123" }) as Array<Record<string, unknown>>;
    assert.deepEqual(hits.map((p) => p.personId), ["p-bob"]);
    assert.throws(() => rt.query("findPersonByPhone", { phone: 2025550123 }), /QUERY_PARAMETER_TYPE/);
  },
  membersOfGroup: () => {
    const rt = world();
    assert.deepEqual((rt.query("membersOfGroup", { groupId: "g-friends" }) as Array<Record<string, unknown>>).map((p) => p.displayName), ["Alice Example", "Bob Example"]);
    ok(rt, "remove-person-from-group", { membershipId: "m-2" });
    assert.deepEqual((rt.query("membersOfGroup", { groupId: "g-friends" }) as Array<Record<string, unknown>>).map((p) => p.personId), ["p-alice"]);
    assert.throws(() => rt.query("membersOfGroup", { groupId: "g-friends", extra: 1 }), /UNKNOWN_QUERY_PARAMETER/);
  },
  possibleDuplicates: () => {
    const rt = world();
    assert.deepEqual((rt.query("possibleDuplicates", { personId: "p-alice" }) as Array<Record<string, unknown>>).map((p) => p.personId), ["p-alice2"]);
    assert.deepEqual(rt.query("possibleDuplicates", { personId: "p-bob" }), []);
    ok(rt, "merge-persons", { personId: "p-alice2", mergedIntoPersonId: "p-alice" });
    assert.deepEqual(rt.query("possibleDuplicates", { personId: "p-alice" }), [], "merged duplicates disappear");
  },
};

describe("renrakusaki user ontology actions", () => {
  it("every action has a test case", () => {
    assert.deepEqual(Object.keys(ACTION_CASES).sort(), USER_MODEL.actions.map((a) => a.apiName).sort());
  });
  for (const [name, fn] of Object.entries(ACTION_CASES)) it(name, fn);

  it("VALIDATE_AND_EXECUTE without a VALIDATE_ONLY ticket fails closed", () => {
    const rt = world();
    const params = { personId: "p-new", displayName: "New" };
    const dry = rt.apply("create-person", "VALIDATE_ONLY", params);
    assert.equal(dry.ok, true);
    assert.equal(rt.view.get("Person", "p-new"), undefined, "VALIDATE_ONLY writes nothing");
    const forged = rt.apply("create-person", "VALIDATE_AND_EXECUTE", { personId: "p-other", displayName: "Other", validationDigest: dry.validationDigest });
    assert.equal(forged.ok, false);
    const noTicket = createContactsRuntime().apply("create-person", "VALIDATE_AND_EXECUTE", { ...params, validationDigest: dry.validationDigest });
    assert.match(noTicket.failures.join(), /MISSING_VALIDATE_ONLY_TICKET/);
  });

  it("Green-Cross and ADR-0093 guards reject egress and secrets", () => {
    const rt = world();
    rejects(rt, "update-person", { personId: "p-bob", egressPermitted: true }, /GREEN_CROSS_EGRESS_FORBIDDEN/);
    rejects(rt, "update-person", { personId: "p-bob", jobTitle: ["ghp", "syntheticTest00000000000000000"].join("_") }, /ADR_0093_SECRET_PATTERN/);
    rejects(rt, "create-email-address", { emailAddressId: "e-g", personId: "p-bob", address: "x@mail.gftd.example", label: "work", isPrimary: false }, /GFTD_ACCESS_FORBIDDEN/);
  });

  it("consent scope rule (KOTOBA-164) derives explicit-per-action for external transmission", () => {
    assert.equal(evaluateConsentScope({ reversible: false, impactScope: "external", externalTransmission: true, personalData: true }), "explicit-per-action");
    assert.equal(evaluateConsentScope({ reversible: true, impactScope: "self", externalTransmission: false, personalData: true }), "owner-implicit");
    assert.equal(evaluateConsentScope({ reversible: true, impactScope: "self", externalTransmission: false, personalData: false }), "none");
    const external = USER_MODEL.actions.filter((a) => a.externalTransmission).map((a) => a.apiName);
    assert.deepEqual(external, ["share-person"]);
  });
});

describe("renrakusaki query types (Functions)", () => {
  it("every query type has a test case", () => {
    assert.deepEqual(Object.keys(QUERY_CASES).sort(), USER_MODEL.queries.map((q) => q.apiName).sort());
  });
  for (const [name, fn] of Object.entries(QUERY_CASES)) it(name, fn);
});

describe("synthetic fixtures (PII-free)", () => {
  it("every email and phone in this test file is from a reserved synthetic range", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL(import.meta.url), "utf8");
    const emails = src.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
    for (const e of emails) assert.ok(isSyntheticEmail(e), `non-synthetic email in fixtures: ${e}`);
    const phones = src.match(/\+1[0-9]{10}\b/g) ?? [];
    for (const p of phones) assert.ok(isSyntheticPhone(p), `non-synthetic phone in fixtures: ${p}`);
  });
});
