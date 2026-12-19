# network-awai/app-renrakusaki — Palantir OSDK & Kotoba OaC

Contacts (Google Contacts counterpart) ontology as code. One declarative model in
`user-model.mts` drives the `@osdk/maker` definitions (`ontology.mts` via `oac-maker.mts`),
the generated `@osdk/client` SDK (including query types), and the fail-closed runtime
(`oac-kit.mts`).

## Two namespaces

| Namespace | Entry | Output | Contents |
|---|---|---|---|
| User | `ontology.mts` | `ontology.json`, `ontology-metadata.json`, `sdk/` | User contact data only |
| Repo meta | `repo-meta.mts` | `repo-meta/ontology.json`, `repo-meta/sdk/` | `McpComponent`, `SurfaceArtifact`, `MigrationEvent`, `PublicationRecord`, `gov.DomainGovernedArtifact`, `gov.RepositoryAnchor`, `oac.SekaiShushuDomain` |

## User object types

`Person`, `EmailAddress`, `PhoneNumber`, `PostalAddress`, `Organization`, `ContactGroup`,
`GroupMembership`, `ContactIdentity`, `FollowRelationship`, `TransmissionConsent`, `ContactShare`.

`Person` (primary key `personId`) is the canonical person type for Awai apps. Sibling apps
reference it by api name `renrakusaki.Person` (otegami senders and recipients, yotei attendees).
Cross-app reference held here: `Person.photoFileId` -> `hozon.File` (`fileId`).

## Query types (Functions)

`findPersonByEmail`, `findPersonByPhone`, `membersOfGroup`, `possibleDuplicates`.

## Rules

- Every action runs `VALIDATE_ONLY` first; `VALIDATE_AND_EXECUTE` needs the matching validation ticket.
- `share-person` is external transmission: it needs an unexpired, single-use `TransmissionConsent`
  bound to the exact recipient set (KOTOBA-164 explicit-per-action scope).
- Green-Cross (`ADR-2608130100`) and Credential Cards (`ADR-0093`) guards reject egress and secrets.
- Test fixtures use synthetic data only (RFC 2606 domains, `555-01xx` numbers); a test enforces it.

## Commands

```
pnpm install --frozen-lockfile
pnpm run generate-sdk   # regenerate both namespaces
pnpm run check          # deterministic SDK check, typecheck, validate, tests
```
