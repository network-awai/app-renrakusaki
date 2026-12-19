import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ContactIdentity } from './ContactIdentity.js';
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

export namespace FollowRelationship {
  export type PropertyKeys =
    | 'createdAt'
    | 'establishedAt'
    | 'isRevoked'
    | 'relationshipId'
    | 'revokedAt'
    | 'sourceIdentityId'
    | 'targetIdentityId'
    | 'updatedAt';

  export interface Links {
    readonly sourceIdentity: $SingleLinkAccessor<ContactIdentity>;
    readonly targetIdentity: $SingleLinkAccessor<ContactIdentity>;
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
     *   display name: 'EstablishedAt'
     */
    readonly establishedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IsRevoked'
     */
    readonly isRevoked: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RelationshipId'
     */
    readonly relationshipId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RevokedAt'
     */
    readonly revokedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SourceIdentityId'
     */
    readonly sourceIdentityId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetIdentityId'
     */
    readonly targetIdentityId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<FollowRelationship, FollowRelationship.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FollowRelationship.Props = keyof FollowRelationship.Props,
  > = $Osdk.Instance<FollowRelationship, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FollowRelationship.Props = keyof FollowRelationship.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface FollowRelationship extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'FollowRelationship';
  primaryKeyApiName: 'relationshipId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: FollowRelationship.ObjectSet;
    props: FollowRelationship.Props;
    linksType: FollowRelationship.Links;
    strictProps: FollowRelationship.StrictProps;
    requiredProps: 'relationshipId';
    apiName: 'FollowRelationship';
    description: 'A directed follow edge between two contact identities.';
    displayName: 'Follow Relationship';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      sourceIdentity: $ObjectMetadata.Link<ContactIdentity, false>;
      targetIdentity: $ObjectMetadata.Link<ContactIdentity, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'relationshipId';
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
       *   display name: 'EstablishedAt'
       */
      establishedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IsRevoked'
       */
      isRevoked: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RelationshipId'
       */
      relationshipId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevokedAt'
       */
      revokedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SourceIdentityId'
       */
      sourceIdentityId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetIdentityId'
       */
      targetIdentityId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.FollowRelationship';
    status: 'ACTIVE';
    titleProperty: 'relationshipId';
    type: 'object';
    visibility: undefined;
  };
}

export const FollowRelationship = {
  type: 'object',
  apiName: 'FollowRelationship',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'relationshipId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.FollowRelationship',
  },
} satisfies FollowRelationship & { internalDoNotUseMetadata: { rid: string } } as FollowRelationship;
