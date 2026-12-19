<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# network-awai/app-renrakusaki — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.network-awai-app-renrakusaki-v1`
- **Display Name**: Renrakusaki Contact Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `renrakusakiContactsToRepositoryAnchor` -> `gov.RepositoryAnchor`, `renrakusakiContactsToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 1 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `ContactIdentity` (PK: `entityId`) — A person or entity record within the Renrakusaki contact network, serving as the central node for all contact-related data.
- `Organization` (PK: `entityId`) — An organizational entity that can be associated with contact identities for grouping and affiliation purposes.
- `ContactGroup` (PK: `entityId`) — A named collection of contact identities used for batch operations, sharing, and organizational grouping.
- `TransmissionConsent` (PK: `entityId`) — A consent record governing whether a contact identity permits data transmission to or from another party.
- `FollowRelationship` (PK: `entityId`) — A directed relationship record between two contact identities representing a follow or subscription connection.
- `ContactShare` (PK: `entityId`) — A record tracking when and to whom a contact identity's data has been shared for audit and revocation purposes.
