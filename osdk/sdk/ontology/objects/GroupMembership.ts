import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Person } from './Person.js';
import type { ContactGroup } from './ContactGroup.js';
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

export namespace GroupMembership {
  export type PropertyKeys = 'createdAt' | 'groupId' | 'membershipId' | 'personId' | 'updatedAt';

  export interface Links {
    readonly group: $SingleLinkAccessor<ContactGroup>;
    readonly person: $SingleLinkAccessor<Person>;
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
     *   display name: 'GroupId'
     */
    readonly groupId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MembershipId'
     */
    readonly membershipId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'PersonId'
     */
    readonly personId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<GroupMembership, GroupMembership.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof GroupMembership.Props = keyof GroupMembership.Props,
  > = $Osdk.Instance<GroupMembership, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof GroupMembership.Props = keyof GroupMembership.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface GroupMembership extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'GroupMembership';
  primaryKeyApiName: 'membershipId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: GroupMembership.ObjectSet;
    props: GroupMembership.Props;
    linksType: GroupMembership.Links;
    strictProps: GroupMembership.StrictProps;
    requiredProps: 'membershipId';
    apiName: 'GroupMembership';
    description: 'Membership of a Person in a ContactGroup (many-to-many join object).';
    displayName: 'Group Membership';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      group: $ObjectMetadata.Link<ContactGroup, false>;
      person: $ObjectMetadata.Link<Person, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'membershipId';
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
       *   display name: 'GroupId'
       */
      groupId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MembershipId'
       */
      membershipId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PersonId'
       */
      personId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.GroupMembership';
    status: 'ACTIVE';
    titleProperty: 'membershipId';
    type: 'object';
    visibility: undefined;
  };
}

export const GroupMembership = {
  type: 'object',
  apiName: 'GroupMembership',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'membershipId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.GroupMembership',
  },
} satisfies GroupMembership & { internalDoNotUseMetadata: { rid: string } } as GroupMembership;
