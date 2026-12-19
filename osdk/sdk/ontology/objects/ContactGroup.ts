import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { GroupMembership } from './GroupMembership.js';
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

export namespace ContactGroup {
  export type PropertyKeys = 'createdAt' | 'description' | 'groupId' | 'kind' | 'name' | 'updatedAt';

  export interface Links {
    readonly memberships: GroupMembership.ObjectSet;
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
     *   display name: 'Description'
     */
    readonly description: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GroupId'
     */
    readonly groupId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Kind'
     */
    readonly kind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Name'
     */
    readonly name: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ContactGroup, ContactGroup.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ContactGroup.Props = keyof ContactGroup.Props,
  > = $Osdk.Instance<ContactGroup, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ContactGroup.Props = keyof ContactGroup.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ContactGroup extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ContactGroup';
  primaryKeyApiName: 'groupId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ContactGroup.ObjectSet;
    props: ContactGroup.Props;
    linksType: ContactGroup.Links;
    strictProps: ContactGroup.StrictProps;
    requiredProps: 'groupId';
    apiName: 'ContactGroup';
    description: 'A label / group of contacts (Google Contacts labels). System groups cannot be renamed or deleted.';
    displayName: 'Contact Group';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      memberships: $ObjectMetadata.Link<GroupMembership, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'groupId';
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
       *   display name: 'Description'
       */
      description: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GroupId'
       */
      groupId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Kind'
       */
      kind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Name'
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.ContactGroup';
    status: 'ACTIVE';
    titleProperty: 'name';
    type: 'object';
    visibility: undefined;
  };
}

export const ContactGroup = {
  type: 'object',
  apiName: 'ContactGroup',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'groupId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ContactGroup',
  },
} satisfies ContactGroup & { internalDoNotUseMetadata: { rid: string } } as ContactGroup;
