import { REPO_META_ACTION_BINDINGS, type RepoMetaActionApiName } from "./constants.mts";
import { computeValidationDigest, createContactsRuntime, createRepoMetaRuntime, getSchemaSummary } from "./runtime.mts";

const cmd = process.argv[2] ?? "inspect";

if (cmd === "inspect" || cmd === "summary") {
  console.log(JSON.stringify({ ok: true, command: cmd, schema: getSchemaSummary() }, null, 2));
} else if (cmd === "validate") {
  // User ontology: VALIDATE_ONLY dry run on synthetic data (no state change).
  const contacts = createContactsRuntime();
  const userDry = contacts.apply("create-person", "VALIDATE_ONLY", { personId: "person-validate", displayName: "Validate Example" });
  // Repo-meta ontology: governed VALIDATE_ONLY dry run.
  const meta = createRepoMetaRuntime();
  const firstAction = Object.keys(REPO_META_ACTION_BINDINGS)[0] as RepoMetaActionApiName;
  const binding = REPO_META_ACTION_BINDINGS[firstAction];
  const basePayload: Record<string, unknown> = {
    [binding.primaryKey]: "validate-repo-meta",
    egressPermitted: false,
    executionMode: "VALIDATE_ONLY",
    governanceStatus: "admitted",
    createdAt: "2026-12-16T00:00:00.000Z",
  };
  basePayload.validationDigest = computeValidationDigest(basePayload);
  const metaDry = meta.executeAction(firstAction, "VALIDATE_ONLY", basePayload);
  if (!userDry.ok || !metaDry.ok) {
    console.error(JSON.stringify({ userDry, metaDry }, null, 2));
    process.exit(1);
  }
  console.log(JSON.stringify({ ok: true, command: "validate", userDry, metaDry }, null, 2));
} else {
  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}
