import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ContactShare } from './ContactShare.js';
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

export namespace TransmissionConsent {
  export type PropertyKeys =
    'actionScope' | 'consentId' | 'createdAt' | 'expiresAt' | 'recipientSetSha256' | 'state' | 'updatedAt';

  export interface Links {
    readonly shares: ContactShare.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ActionScope'
     */
    readonly actionScope: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ConsentId'
     */
    readonly consentId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExpiresAt'
     */
    readonly expiresAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecipientSetSha256'
     */
    readonly recipientSetSha256: $PropType['string'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<TransmissionConsent, TransmissionConsent.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TransmissionConsent.Props = keyof TransmissionConsent.Props,
  > = $Osdk.Instance<TransmissionConsent, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TransmissionConsent.Props = keyof TransmissionConsent.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TransmissionConsent extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TransmissionConsent';
  primaryKeyApiName: 'consentId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TransmissionConsent.ObjectSet;
    props: TransmissionConsent.Props;
    linksType: TransmissionConsent.Links;
    strictProps: TransmissionConsent.StrictProps;
    requiredProps: 'consentId';
    apiName: 'TransmissionConsent';
    description: "The user's explicit, single-use consent (KOTOBA-164) for one external transmission to an exact recipient set.";
    displayName: 'Transmission Consent';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      shares: $ObjectMetadata.Link<ContactShare, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'consentId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ActionScope'
       */
      actionScope: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ConsentId'
       */
      consentId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExpiresAt'
       */
      expiresAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecipientSetSha256'
       */
      recipientSetSha256: $PropertyDef<'string', 'nullable', 'single'>;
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
    rid: 'ri.TransmissionConsent';
    status: 'ACTIVE';
    titleProperty: 'consentId';
    type: 'object';
    visibility: undefined;
  };
}

export const TransmissionConsent = {
  type: 'object',
  apiName: 'TransmissionConsent',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'consentId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TransmissionConsent',
  },
} satisfies TransmissionConsent & { internalDoNotUseMetadata: { rid: string } } as TransmissionConsent;
