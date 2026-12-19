import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { EmailAddress } from './EmailAddress.js';
import type { PhoneNumber } from './PhoneNumber.js';
import type { PostalAddress } from './PostalAddress.js';
import type { Organization } from './Organization.js';
import type { GroupMembership } from './GroupMembership.js';
import type { ContactIdentity } from './ContactIdentity.js';
import type { ContactShare } from './ContactShare.js';
import type { File } from './File.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace Person {
  export type PropertyKeys =
    | 'createdAt'
    | 'displayName'
    | 'familyName'
    | 'givenName'
    | 'identityId'
    | 'isStarred'
    | 'jobTitle'
    | 'mergedIntoPersonId'
    | 'nickname'
    | 'notesCid'
    | 'organizationId'
    | 'personId'
    | 'photoFileId'
    | 'state'
    | 'updatedAt';

  export interface Links {
    readonly emailAddresses: EmailAddress.ObjectSet;
    readonly groupMemberships: GroupMembership.ObjectSet;
    readonly identity: $SingleLinkAccessor<ContactIdentity>;
    readonly mergedDuplicates: Person.ObjectSet;
    readonly mergedInto: $SingleLinkAccessor<Person>;
    readonly organization: $SingleLinkAccessor<Organization>;
    readonly phoneNumbers: PhoneNumber.ObjectSet;
    readonly photoFile: $SingleLinkAccessor<File>;
    readonly postalAddresses: PostalAddress.ObjectSet;
    readonly shares: ContactShare.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DisplayName'
     */
    readonly displayName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FamilyName'
     */
    readonly familyName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GivenName'
     */
    readonly givenName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IdentityId',
     *
     *   description: Network identity of this person, if they are on the Awai network.
     */
    readonly identityId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IsStarred'
     */
    readonly isStarred: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'JobTitle'
     */
    readonly jobTitle: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MergedIntoPersonId'
     */
    readonly mergedIntoPersonId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Nickname'
     */
    readonly nickname: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NotesCid',
     *
     *   description: Content address of the user's private notes (never inline plaintext).
     */
    readonly notesCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OrganizationId'
     */
    readonly organizationId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PersonId'
     */
    readonly personId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'PhotoFileId'
     */
    readonly photoFileId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'State'
     */
    readonly state: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Person, Person.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Person.Props = keyof Person.Props,
  > = $Osdk.Instance<Person, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Person.Props = keyof Person.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Person extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Person';
  primaryKeyApiName: 'personId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: Person.ObjectSet;
    props: Person.Props;
    linksType: Person.Links;
    strictProps: Person.StrictProps;
    requiredProps: 'personId';
    apiName: 'Person';
    description: 'A contact the user knows. Canonical Person type for Awai apps: otegami senders/recipients and yotei attendees reference renrakusaki.Person by personId.';
    displayName: 'Person';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      emailAddresses: $ObjectMetadata.Link<EmailAddress, true>;
      groupMemberships: $ObjectMetadata.Link<GroupMembership, true>;
      identity: $ObjectMetadata.Link<ContactIdentity, false>;
      mergedDuplicates: $ObjectMetadata.Link<Person, true>;
      mergedInto: $ObjectMetadata.Link<Person, false>;
      organization: $ObjectMetadata.Link<Organization, false>;
      phoneNumbers: $ObjectMetadata.Link<PhoneNumber, true>;
      photoFile: $ObjectMetadata.Link<File, false>;
      postalAddresses: $ObjectMetadata.Link<PostalAddress, true>;
      shares: $ObjectMetadata.Link<ContactShare, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'personId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DisplayName'
       */
      displayName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FamilyName'
       */
      familyName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GivenName'
       */
      givenName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IdentityId',
       *
       *   description: Network identity of this person, if they are on the Awai network.
       */
      identityId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IsStarred'
       */
      isStarred: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'JobTitle'
       */
      jobTitle: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MergedIntoPersonId'
       */
      mergedIntoPersonId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Nickname'
       */
      nickname: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NotesCid',
       *
       *   description: Content address of the user's private notes (never inline plaintext).
       */
      notesCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OrganizationId'
       */
      organizationId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PersonId'
       */
      personId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PhotoFileId'
       */
      photoFileId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'State'
       */
      state: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.Person';
    status: 'ACTIVE';
    titleProperty: 'displayName';
    type: 'object';
    visibility: undefined;
  };
}

export const Person = {
  type: 'object',
  apiName: 'Person',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'personId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.Person',
  },
} satisfies Person & { internalDoNotUseMetadata: { rid: string } } as Person;
