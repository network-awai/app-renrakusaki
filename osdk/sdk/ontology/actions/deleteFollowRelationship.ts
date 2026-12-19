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

export namespace deleteFollowRelationship {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<FollowRelationship>;
    };
  };

  /**
   * Delete a follow relationship record.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<FollowRelationship>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Delete a follow relationship record.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteFollowRelationship.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteFollowRelationship.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Delete a follow relationship record.
 * @param {ActionParam.ObjectType<FollowRelationship>} objectToDeleteParameter
 */
export interface deleteFollowRelationship extends ActionDefinition<deleteFollowRelationship.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteFollowRelationship';
    description: 'Delete a follow relationship record.';
    displayName: 'Delete Follow Relationship';
    modifiedEntities: {};
    parameters: deleteFollowRelationship.ParamsDefinition;
    rid: 'ri.action.delete-follow-relationship';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-follow-relationship';

    signatures: deleteFollowRelationship.Signatures;
  };
  apiName: 'deleteFollowRelationship';
  type: 'action';
  unsanitizedApiName: 'delete-follow-relationship';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteFollowRelationship: deleteFollowRelationship = {
  apiName: 'deleteFollowRelationship',
  type: 'action',
  unsanitizedApiName: 'delete-follow-relationship',
  osdkMetadata: $osdkMetadata,
};
