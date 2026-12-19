import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Person } from './Person.js';
import type { TransmissionConsent } from './TransmissionConsent.js';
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

export namespace ContactShare {
  export type PropertyKeys =
    'consentId' | 'createdAt' | 'personId' | 'recipientAddress' | 'shareId' | 'state' | 'updatedAt';

  export interface Links {
    readonly consent: $SingleLinkAccessor<TransmissionConsent>;
    readonly person: $SingleLinkAccessor<Person>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ConsentId'
     */
    readonly consentId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PersonId'
     */
    readonly personId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecipientAddress'
     */
    readonly recipientAddress: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShareId'
     */
    readonly shareId: $PropType['string'];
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

  export interface ObjectSet extends $ObjectSet<ContactShare, ContactShare.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ContactShare.Props = keyof ContactShare.Props,
  > = $Osdk.Instance<ContactShare, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ContactShare.Props = keyof ContactShare.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ContactShare extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ContactShare';
  primaryKeyApiName: 'shareId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ContactShare.ObjectSet;
    props: ContactShare.Props;
    linksType: ContactShare.Links;
    strictProps: ContactShare.StrictProps;
    requiredProps: 'shareId';
    apiName: 'ContactShare';
    description: 'Sharing a contact card with someone outside (external transmission, consent-gated). The host performs the transfer; the record holds no card content.';
    displayName: 'Contact Share';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      consent: $ObjectMetadata.Link<TransmissionConsent, false>;
      person: $ObjectMetadata.Link<Person, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'shareId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ConsentId'
       */
      consentId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PersonId'
       */
      personId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecipientAddress'
       */
      recipientAddress: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShareId'
       */
      shareId: $PropertyDef<'string', 'non-nullable', 'single'>;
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
    rid: 'ri.ContactShare';
    status: 'ACTIVE';
    titleProperty: 'shareId';
    type: 'object';
    visibility: undefined;
  };
}

export const ContactShare = {
  type: 'object',
  apiName: 'ContactShare',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'shareId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ContactShare',
  },
} satisfies ContactShare & { internalDoNotUseMetadata: { rid: string } } as ContactShare;
