import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { FollowRelationship } from '../objects/FollowRelationship.js';

export namespace revokeFollowRelationship {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<FollowRelationship>;
    };
    revokedAt: {
      displayName: 'RevokedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
  };

  /**
   * Revoke an existing follow relationship, recording the revocation time.
   */
  export interface Params {
    readonly objectToModifyParameter: ActionParam.ObjectType<FollowRelationship>;

    readonly revokedAt: ActionParam.PrimitiveType<'timestamp'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Revoke an existing follow relationship, recording the revocation time.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: revokeFollowRelationship.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<revokeFollowRelationship.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Revoke an existing follow relationship, recording the revocation time.
 * @param {ActionParam.ObjectType<FollowRelationship>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"timestamp">} revokedAt
 */
export interface revokeFollowRelationship extends ActionDefinition<revokeFollowRelationship.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'revokeFollowRelationship';
    description: 'Revoke an existing follow relationship, recording the revocation time.';
    displayName: 'Revoke Follow Relationship';
    modifiedEntities: {
      FollowRelationship: {
        created: false;
        modified: true;
      };
    };
    parameters: revokeFollowRelationship.ParamsDefinition;
    rid: 'ri.action.revoke-follow-relationship';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'revoke-follow-relationship';

    signatures: revokeFollowRelationship.Signatures;
  };
  apiName: 'revokeFollowRelationship';
  type: 'action';
  unsanitizedApiName: 'revoke-follow-relationship';
  osdkMetadata: typeof $osdkMetadata;
}

export const revokeFollowRelationship: revokeFollowRelationship = {
  apiName: 'revokeFollowRelationship',
  type: 'action',
  unsanitizedApiName: 'revoke-follow-relationship',
  osdkMetadata: $osdkMetadata,
};
