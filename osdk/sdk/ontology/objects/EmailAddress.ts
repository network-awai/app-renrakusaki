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

export namespace EmailAddress {
  export type PropertyKeys =
    'address' | 'createdAt' | 'emailAddressId' | 'isPrimary' | 'label' | 'personId' | 'updatedAt';

  export interface Links {
    readonly person: $SingleLinkAccessor<Person>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Address'
     */
    readonly address: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EmailAddressId'
     */
    readonly emailAddressId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'IsPrimary'
     */
    readonly isPrimary: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Label'
     */
    readonly label: $PropType['string'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<EmailAddress, EmailAddress.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof EmailAddress.Props = keyof EmailAddress.Props,
  > = $Osdk.Instance<EmailAddress, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof EmailAddress.Props = keyof EmailAddress.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface EmailAddress extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'EmailAddress';
  primaryKeyApiName: 'emailAddressId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: EmailAddress.ObjectSet;
    props: EmailAddress.Props;
    linksType: EmailAddress.Links;
    strictProps: EmailAddress.StrictProps;
    requiredProps: 'emailAddressId';
    apiName: 'EmailAddress';
    description: 'An email address belonging to a Person.';
    displayName: 'Email Address';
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
    primaryKeyApiName: 'emailAddressId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Address'
       */
      address: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EmailAddressId'
       */
      emailAddressId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IsPrimary'
       */
      isPrimary: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Label'
       */
      label: $PropertyDef<'string', 'nullable', 'single'>;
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
    rid: 'ri.EmailAddress';
    status: 'ACTIVE';
    titleProperty: 'address';
    type: 'object';
    visibility: undefined;
  };
}

export const EmailAddress = {
  type: 'object',
  apiName: 'EmailAddress',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'emailAddressId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.EmailAddress',
  },
} satisfies EmailAddress & { internalDoNotUseMetadata: { rid: string } } as EmailAddress;
