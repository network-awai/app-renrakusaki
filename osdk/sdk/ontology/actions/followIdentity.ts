import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace followIdentity {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    establishedAt: {
      displayName: 'EstablishedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    relationshipId: {
      displayName: 'RelationshipId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sourceIdentityId: {
      displayName: 'SourceIdentityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    targetIdentityId: {
      displayName: 'TargetIdentityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Create a directed follow edge between two contact identities.
   */
  export interface Params {
    readonly establishedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly relationshipId: ActionParam.PrimitiveType<'string'>;

    readonly sourceIdentityId: ActionParam.PrimitiveType<'string'>;

    readonly targetIdentityId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a directed follow edge between two contact identities.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: followIdentity.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<followIdentity.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a directed follow edge between two contact identities.
 * @param {ActionParam.PrimitiveType<"timestamp">} establishedAt
 * @param {ActionParam.PrimitiveType<"string">} relationshipId
 * @param {ActionParam.PrimitiveType<"string">} sourceIdentityId
 * @param {ActionParam.PrimitiveType<"string">} targetIdentityId
 */
export interface followIdentity extends ActionDefinition<followIdentity.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'followIdentity';
    description: 'Create a directed follow edge between two contact identities.';
    displayName: 'Follow Identity';
    modifiedEntities: {
      FollowRelationship: {
        created: true;
        modified: false;
      };
    };
    parameters: followIdentity.ParamsDefinition;
    rid: 'ri.action.follow-identity';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'follow-identity';

    signatures: followIdentity.Signatures;
  };
  apiName: 'followIdentity';
  type: 'action';
  unsanitizedApiName: 'follow-identity';
  osdkMetadata: typeof $osdkMetadata;
}

export const followIdentity: followIdentity = {
  apiName: 'followIdentity',
  type: 'action',
  unsanitizedApiName: 'follow-identity',
  osdkMetadata: $osdkMetadata,
};
