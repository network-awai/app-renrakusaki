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

export namespace PostalAddress {
  export type PropertyKeys =
    | 'countryCode'
    | 'createdAt'
    | 'label'
    | 'locality'
    | 'personId'
    | 'postalAddressId'
    | 'postalCode'
    | 'region'
    | 'streetAddress'
    | 'updatedAt';

  export interface Links {
    readonly person: $SingleLinkAccessor<Person>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CountryCode'
     */
    readonly countryCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Label'
     */
    readonly label: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Locality'
     */
    readonly locality: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PersonId'
     */
    readonly personId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PostalAddressId'
     */
    readonly postalAddressId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'PostalCode'
     */
    readonly postalCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Region'
     */
    readonly region: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StreetAddress'
     */
    readonly streetAddress: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PostalAddress, PostalAddress.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PostalAddress.Props = keyof PostalAddress.Props,
  > = $Osdk.Instance<PostalAddress, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PostalAddress.Props = keyof PostalAddress.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PostalAddress extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PostalAddress';
  primaryKeyApiName: 'postalAddressId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PostalAddress.ObjectSet;
    props: PostalAddress.Props;
    linksType: PostalAddress.Links;
    strictProps: PostalAddress.StrictProps;
    requiredProps: 'postalAddressId';
    apiName: 'PostalAddress';
    description: 'A postal address belonging to a Person.';
    displayName: 'Postal Address';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      person: $ObjectMetadata.Link<Person, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'postalAddressId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CountryCode'
       */
      countryCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Label'
       */
      label: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Locality'
       */
      locality: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PersonId'
       */
      personId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PostalAddressId'
       */
      postalAddressId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PostalCode'
       */
      postalCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Region'
       */
      region: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StreetAddress'
       */
      streetAddress: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.PostalAddress';
    status: 'ACTIVE';
    titleProperty: 'locality';
    type: 'object';
    visibility: undefined;
  };
}

export const PostalAddress = {
  type: 'object',
  apiName: 'PostalAddress',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'postalAddressId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.PostalAddress',
  },
} satisfies PostalAddress & { internalDoNotUseMetadata: { rid: string } } as PostalAddress;
