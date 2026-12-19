export {
  addPersonToGroup,
  createContactGroup,
  createContactIdentity,
  createEmailAddress,
  createOrganization,
  createPerson,
  createPhoneNumber,
  createPostalAddress,
  deleteContactGroup,
  deleteContactIdentity,
  deleteEmailAddress,
  deleteFollowRelationship,
  deleteOrganization,
  deletePerson,
  deletePhoneNumber,
  deletePostalAddress,
  followIdentity,
  grantTransmissionConsent,
  mergePersons,
  removePersonFromGroup,
  restorePerson,
  revokeContactShare,
  revokeFollowRelationship,
  revokeTransmissionConsent,
  sharePerson,
  trashPerson,
  updateContactGroup,
  updateContactIdentity,
  updateEmailAddress,
  updateOrganization,
  updatePerson,
  updatePhoneNumber,
  updatePostalAddress,
} from './ontology/actions.js';
export * as $Actions from './ontology/actions.js';
export {} from './ontology/agents.js';
export * as $Agents from './ontology/agents.js';
export {} from './ontology/interfaces.js';
export * as $Interfaces from './ontology/interfaces.js';
export {
  ContactGroup,
  ContactIdentity,
  ContactShare,
  EmailAddress,
  FollowRelationship,
  GroupMembership,
  File,
  Organization,
  Person,
  PhoneNumber,
  PostalAddress,
  TransmissionConsent,
} from './ontology/objects.js';
export * as $Objects from './ontology/objects.js';
export { findPersonByEmail, findPersonByPhone, membersOfGroup, possibleDuplicates } from './ontology/queries.js';
export * as $Queries from './ontology/queries.js';
export { $osdkMetadata } from './OntologyMetadata.js';
export { $branch, $ontologyRid } from './OntologyMetadata.js';
