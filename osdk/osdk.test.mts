import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  ONTOLOGY_RID,
  REPO_META_ACTION_BINDINGS,
  REPO_META_OBJECT_TYPE_PRIMARY_KEYS,
  REPO_META_ONTOLOGY_RID,
  type RepoMetaActionApiName,
} from "./constants.mts";
import { computeValidationDigest, createRepoMetaRuntime, getSchemaSummary } from "./runtime.mts";
import { USER_MODEL } from "./user-model.mts";

const osdkDir = import.meta.dirname;
const REPO_META_TYPES = Object.keys(REPO_META_OBJECT_TYPE_PRIMARY_KEYS);

describe("network-awai/app-renrakusaki Palantir OSDK & Kotoba OaC", () => {
  it("user and repo-meta ontologies compile to separate checked-in IR, metadata and SDK manifests", () => {
    const userManifest = JSON.parse(readFileSync(join(osdkDir, "sdk-manifest.json"), "utf8")) as { ontologyRid: string; ontologySha256: string; sdkTreeSha256: string };
    const metaManifest = JSON.parse(readFileSync(join(osdkDir, "repo-meta", "sdk-manifest.json"), "utf8")) as { ontologyRid: string; sdkTreeSha256: string };
    assert.equal(userManifest.ontologyRid, ONTOLOGY_RID);
    assert.equal(metaManifest.ontologyRid, REPO_META_ONTOLOGY_RID);
    assert.match(userManifest.ontologySha256, /^[0-9a-f]{64}$/);
    assert.notEqual(userManifest.sdkTreeSha256, metaManifest.sdkTreeSha256);

    const summary = getSchemaSummary();
    assert.deepEqual([...summary.user.objectTypes].sort(), USER_MODEL.objects.map((o) => o.apiName).sort());
    assert.deepEqual([...summary.user.actionTypes].sort(), USER_MODEL.actions.map((a) => a.apiName).sort());
    assert.equal(summary.user.linkTypes.length, USER_MODEL.links.length);
    assert.deepEqual([...summary.repoMeta.objectTypes].sort(), [...REPO_META_TYPES].sort());
    assert.equal(summary.kotobaOacPresent, true);
    const oacTxt = readFileSync(join(osdkDir, "ontology.oac.kotoba"), "utf8");
    assert.match(oacTxt, /\(:schema-version "kotoba\/oac\/v1"\)/);
  });

  it("keeps repository-management types out of the user ontology", () => {
    const summary = getSchemaSummary();
    const forbidden = [
      ...REPO_META_TYPES,
      "MigrationPlan",
      "WasmArtifact",
      "TestSuite",
      "ConformanceTestSuite",
      "DependencyFloor",
      "ModelProvenance",
      "BotProfile",
      "DeliveryPipeline",
      "TrustReceipt",
      "OtehonVerificationRun",
    ];
    for (const t of forbidden) assert.ok(!summary.user.objectTypes.includes(t), `${t} must live in repo-meta`);
    assert.equal(summary.user.interfaceTypes.length, 0);
    assert.ok(!summary.user.importedObjectTypes.includes("gov.RepositoryAnchor"));
    // Governance imports stay with repo-meta.
    assert.ok(summary.repoMeta.importedInterfaceTypes.includes("gov.DomainGovernedArtifact"));
    assert.ok(summary.repoMeta.importedObjectTypes.includes("gov.RepositoryAnchor"));
    assert.ok(summary.repoMeta.crossOntologyLinks.length >= 2);
  });

  it("generated user SDK exposes every query type (Function)", () => {
    const queriesIndex = readFileSync(join(osdkDir, "sdk", "ontology", "queries.ts"), "utf8");
    for (const q of USER_MODEL.queries) assert.match(queriesIndex, new RegExp(`\\b${q.apiName}\\b`));
    const meta = JSON.parse(readFileSync(join(osdkDir, "ontology-metadata.json"), "utf8")) as { queryTypes: Record<string, { output: { type: string } }> };
    for (const q of USER_MODEL.queries) assert.equal(meta.queryTypes[q.apiName].output.type, "objectSet");
  });

  for (const actionApiName of Object.keys(REPO_META_ACTION_BINDINGS) as RepoMetaActionApiName[]) {
    it(`repo-meta ${actionApiName}: VALIDATE_ONLY -> VALIDATE_AND_EXECUTE and Green-Cross fail-closed`, () => {
      const runtime = createRepoMetaRuntime();
      const binding = REPO_META_ACTION_BINDINGS[actionApiName];
      assert.equal(runtime.executeAction(actionApiName, "VALIDATE_ONLY", { egressPermitted: false }).ok, false);
      assert.equal(runtime.executeAction(actionApiName, "VALIDATE_ONLY", { [binding.primaryKey]: "id-1", egressPermitted: true }).ok, false);
      assert.equal(
        runtime.executeAction(actionApiName, "VALIDATE_ONLY", { [binding.primaryKey]: "id-2", egressPermitted: false, token: "synthetic-redacted" }).ok,
        false,
      );
      assert.equal(
        runtime.executeAction(actionApiName, "VALIDATE_ONLY", {
          [binding.primaryKey]: "id-3",
          egressPermitted: false,
          note: ["ghp", "syntheticTest00000000000000000"].join("_"),
        }).ok,
        false,
      );
      const payload: Record<string, unknown> = {
        [binding.primaryKey]: "id-valid-001",
        egressPermitted: false,
        executionMode: "VALIDATE_ONLY",
        governanceStatus: "admitted",
        createdAt: "2026-12-16T00:00:00.000Z",
      };
      payload.validationDigest = computeValidationDigest(payload);
      assert.equal(runtime.executeAction(actionApiName, "VALIDATE_ONLY", payload).ok, true);
      assert.equal(runtime.listObjects(binding.objectType).length, 0);
      assert.equal(runtime.executeAction(actionApiName, "VALIDATE_AND_EXECUTE", { ...payload, executionMode: "VALIDATE_AND_EXECUTE" }).ok, true);
      assert.equal(runtime.listObjects(binding.objectType).length, 1);
      assert.equal(runtime.executeAction(actionApiName, "VALIDATE_AND_EXECUTE", payload).ok, false);
    });
  }
});
