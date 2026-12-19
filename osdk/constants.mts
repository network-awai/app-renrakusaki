export const REPO_FULL_NAME = "network-awai/app-renrakusaki" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.network-awai-app-renrakusaki-v1" as const;
export const ONTOLOGY_NAMESPACE = "network.awai.networkawaiappcontacts" as const;
export const ONTOLOGY_API_NAME = "networkAwaiAppRenrakusaki" as const;
export const ONTOLOGY_DISPLAY_NAME = "Renrakusaki Contacts Ontology" as const;
export const ONTOLOGY_SUMMARY =
  "User ontology for network-awai/app-renrakusaki (Contacts): people, email addresses, phone numbers, postal addresses, organizations, contact groups, network identities and follow relationships, with consent-gated sharing." as const;
export const SDK_PACKAGE_NAME = "@itonami/network-awai-app-renrakusaki-osdk/1" as const;

// Repository-management ontology (separate namespace, separate SDK).
export const REPO_META_ONTOLOGY_RID = "ri.ontology.main.ontology.network-awai-app-renrakusaki-repo-meta-v1" as const;
export const REPO_META_ONTOLOGY_API_NAME = "networkAwaiAppRenrakusakiRepoMeta" as const;
export const REPO_META_DISPLAY_NAME = "Renrakusaki Repository Meta Ontology" as const;
export const REPO_META_SUMMARY =
  "Repository-management ontology for network-awai/app-renrakusaki: MCP components, surface artifacts, migration events and publication records governed by gov.DomainGovernedArtifact." as const;
export const REPO_META_SDK_PACKAGE_NAME = "@itonami/network-awai-app-renrakusaki-repo-meta-osdk/1" as const;

export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const IMPORTED_ONTOLOGY_REFS = [
  "west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)",
  "itonami.oac.keisan.shushu (oac.SekaiShushuDomain)",
  "network-awai/app-hozon (hozon.File)",
] as const;

/** Types this app publishes for sibling apps to reference by api name (never copy). */
export const PUBLISHED_OBJECT_TYPES = {
  "renrakusaki.Person": { localApiName: "Person", primaryKey: "personId", consumers: ["network-awai/app-otegami", "network-awai/app-yotei"] },
} as const;

export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const CONSENT_SCOPE_RULE = "KOTOBA-164" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const REPO_META_OBJECT_TYPE_PRIMARY_KEYS = {
  McpComponent: "componentId",
  SurfaceArtifact: "artifactId",
  MigrationEvent: "eventId",
  PublicationRecord: "publicationId",
} as const;
export const REPO_META_ACTION_BINDINGS = {
  "deploy-mcp-component": { objectType: "McpComponent", primaryKey: "componentId" },
  "publish-surface-artifact": { objectType: "SurfaceArtifact", primaryKey: "artifactId" },
  "execute-migration-event": { objectType: "MigrationEvent", primaryKey: "eventId" },
} as const;
export type RepoMetaActionApiName = keyof typeof REPO_META_ACTION_BINDINGS;
