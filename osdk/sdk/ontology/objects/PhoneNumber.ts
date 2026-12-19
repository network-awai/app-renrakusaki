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

export namespace PhoneNumber {
  export type PropertyKeys = 'createdAt' | 'e164' | 'isPrimary' | 'label' | 'personId' | 'phoneNumberId' | 'updatedAt';

  export interface Links {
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
     *   display name: 'E164'
     */
    readonly e164: $PropType['string'] | undefined;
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
     *   display name: 'PhoneNumberId'
     */
    readonly phoneNumberId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PhoneNumber, PhoneNumber.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PhoneNumber.Props = keyof PhoneNumber.Props,
  > = $Osdk.Instance<PhoneNumber, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PhoneNumber.Props = keyof PhoneNumber.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PhoneNumber extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PhoneNumber';
  primaryKeyApiName: 'phoneNumberId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PhoneNumber.ObjectSet;
    props: PhoneNumber.Props;
    linksType: PhoneNumber.Links;
    strictProps: PhoneNumber.StrictProps;
    requiredProps: 'phoneNumberId';
    apiName: 'PhoneNumber';
    description: 'A phone number (E.164) belonging to a Person.';
    displayName: 'Phone Number';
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
    primaryKeyApiName: 'phoneNumberId';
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
       *   display name: 'E164'
       */
      e164: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'PhoneNumberId'
       */
      phoneNumberId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.PhoneNumber';
    status: 'ACTIVE';
    titleProperty: 'e164';
    type: 'object';
    visibility: undefined;
  };
}

export const PhoneNumber = {
  type: 'object',
  apiName: 'PhoneNumber',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'phoneNumberId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.PhoneNumber',
  },
} satisfies PhoneNumber & { internalDoNotUseMetadata: { rid: string } } as PhoneNumber;
