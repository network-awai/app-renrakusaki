import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Person } from './Person.js';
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

export namespace Organization {
  export type PropertyKeys = 'createdAt' | 'department' | 'domain' | 'name' | 'organizationId' | 'updatedAt';

  export interface Links {
    readonly people: Person.ObjectSet;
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
     *   display name: 'Department'
     */
    readonly department: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Domain'
     */
    readonly domain: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Name'
     */
    readonly name: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OrganizationId'
     */
    readonly organizationId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Organization, Organization.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Organization.Props = keyof Organization.Props,
  > = $Osdk.Instance<Organization, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Organization.Props = keyof Organization.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Organization extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Organization';
  primaryKeyApiName: 'organizationId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: Organization.ObjectSet;
    props: Organization.Props;
    linksType: Organization.Links;
    strictProps: Organization.StrictProps;
    requiredProps: 'organizationId';
    apiName: 'Organization';
    description: 'A company or organization people belong to.';
    displayName: 'Organization';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      people: $ObjectMetadata.Link<Person, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'organizationId';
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
       *   display name: 'Department'
       */
      department: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Domain'
       */
      domain: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Name'
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OrganizationId'
       */
      organizationId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.Organization';
    status: 'ACTIVE';
    titleProperty: 'name';
    type: 'object';
    visibility: undefined;
  };
}

export const Organization = {
  type: 'object',
  apiName: 'Organization',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'organizationId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.Organization',
  },
} satisfies Organization & { internalDoNotUseMetadata: { rid: string } } as Organization;
