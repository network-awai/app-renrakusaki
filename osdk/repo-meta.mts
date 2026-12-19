// Repository-management (repo-meta) ontology for network-awai/app-renrakusaki.
// Kept out of the user ontology (ontology.mts) so that it only describes user contact data.
import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objMcpComponent = defineObject({
  apiName: "McpComponent",
  displayName: "MCP Component",
  pluralDisplayName: "MCP Components",
  description: "A Model Context Protocol component deployed within the contacts surface, providing tooling and agent capabilities.",
  primaryKeyPropertyApiName: "componentId",
  titlePropertyApiName: "componentId",
  implementsInterfaces: interfaceMapping,
  properties: {
    componentId: str(),
    componentName: str(),
    deploymentTimestamp: ts(),
    isDeployed: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objSurfaceArtifact = defineObject({
  apiName: "SurfaceArtifact",
  displayName: "Surface Artifact",
  pluralDisplayName: "Surface Artifacts",
  description: "A compiled or published artifact representing the contacts surface, including WASM modules and EDN surface definitions.",
  primaryKeyPropertyApiName: "artifactId",
  titlePropertyApiName: "artifactId",
  implementsInterfaces: interfaceMapping,
  properties: {
    artifactId: str(),
    artifactPath: str(),
    buildTimestamp: ts(),
    isPublished: bool(),
    artifactSizeBytes: int(),
    componentId: str(),
    eventId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objMigrationEvent = defineObject({
  apiName: "MigrationEvent",
  displayName: "Migration Event",
  pluralDisplayName: "Migration Events",
  description: "A recorded event in the migration pipeline, tracking schema or data transitions between ontology versions.",
  primaryKeyPropertyApiName: "eventId",
  titlePropertyApiName: "eventId",
  implementsInterfaces: interfaceMapping,
  properties: {
    eventId: str(),
    migrationScript: str(),
    executedAt: ts(),
    isExecuted: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objPublicationRecord = defineObject({
  apiName: "PublicationRecord",
  displayName: "Publication Record",
  pluralDisplayName: "Publication Records",
  description: "A record tracking the publication of a surface artifact or MCP component to the contacts surface environment.",
  primaryKeyPropertyApiName: "publicationId",
  titlePropertyApiName: "publicationId",
  implementsInterfaces: interfaceMapping,
  properties: {
    publicationId: str(),
    publishedAt: ts(),
    isPublished: bool(),
    publicationDigest: str(),
    publicationChannel: str(),
    artifactId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkMcpComponentHasSurfaceArtifact = defineLink({
  apiName: "mcpComponentHasSurfaceArtifact",
  one: {
    object: objMcpComponent,
    metadata: {
      apiName: "surfaceArtifacts",
      displayName: "surfaceArtifacts",
      pluralDisplayName: "surfaceArtifacts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSurfaceArtifact,
    metadata: {
      apiName: "hostingComponent",
      displayName: "hostingComponent",
      pluralDisplayName: "hostingComponent",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "componentId",
});

export const linkSurfaceArtifactHasPublicationRecord = defineLink({
  apiName: "surfaceArtifactHasPublicationRecord",
  one: {
    object: objSurfaceArtifact,
    metadata: {
      apiName: "publicationRecords",
      displayName: "publicationRecords",
      pluralDisplayName: "publicationRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objPublicationRecord,
    metadata: {
      apiName: "publishedArtifact",
      displayName: "publishedArtifact",
      pluralDisplayName: "publishedArtifact",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "artifactId",
});

export const linkMigrationEventAffectsSurfaceArtifact = defineLink({
  apiName: "migrationEventAffectsSurfaceArtifact",
  one: {
    object: objMigrationEvent,
    metadata: {
      apiName: "affectedArtifacts",
      displayName: "affectedArtifacts",
      pluralDisplayName: "affectedArtifacts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSurfaceArtifact,
    metadata: {
      apiName: "triggeringEvent",
      displayName: "triggeringEvent",
      pluralDisplayName: "triggeringEvent",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "eventId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "networkAwaiAppRenrakusakiToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "networkAwaiAppRenrakusakiGovernedRecords",
      displayName: "networkAwaiAppRenrakusakiGovernedRecords",
      pluralDisplayName: "networkAwaiAppRenrakusakiGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objMcpComponent,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "networkAwaiAppRenrakusakiToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "networkAwaiAppRenrakusakiDomainItems",
      displayName: "networkAwaiAppRenrakusakiDomainItems",
      pluralDisplayName: "networkAwaiAppRenrakusakiDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objMcpComponent,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionDeployMcpComponent = defineCreateObjectAction({
  objectType: objMcpComponent,
  apiName: "deploy-mcp-component",
  displayName: "Deploy MCP Component",
  description: "Deploys a new MCP component to the contacts surface environment, validating the component digest and setting egress posture.",
  status: "active",
  parameterConfiguration: {
    componentId: reqStr(),
    componentName: reqStr(),
    deploymentTimestamp: reqTs(),
    isDeployed: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionPublishSurfaceArtifact = defineCreateObjectAction({
  objectType: objSurfaceArtifact,
  apiName: "publish-surface-artifact",
  displayName: "Publish Surface Artifact",
  description: "Publishes a compiled surface artifact to the target environment, creating an associated publication record.",
  status: "active",
  parameterConfiguration: {
    artifactId: reqStr(),
    artifactPath: reqStr(),
    buildTimestamp: reqTs(),
    isPublished: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionExecuteMigrationEvent = defineCreateObjectAction({
  objectType: objMigrationEvent,
  apiName: "execute-migration-event",
  displayName: "Execute Migration Event",
  description: "Executes a migration event against the ontology, transitioning schema state according to the governed execution mode.",
  status: "active",
  parameterConfiguration: {
    eventId: reqStr(),
    migrationScript: reqStr(),
    executedAt: reqTs(),
    isExecuted: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
