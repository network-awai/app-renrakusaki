import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { GroupMembership } from '../objects/GroupMembership.js';

export namespace removePersonFromGroup {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<GroupMembership>;
    };
  };

  /**
   * Remove a Person from a ContactGroup.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<GroupMembership>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Remove a Person from a ContactGroup.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: removePersonFromGroup.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<removePersonFromGroup.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Remove a Person from a ContactGroup.
 * @param {ActionParam.ObjectType<GroupMembership>} objectToDeleteParameter
 */
export interface removePersonFromGroup extends ActionDefinition<removePersonFromGroup.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'removePersonFromGroup';
    description: 'Remove a Person from a ContactGroup.';
    displayName: 'Remove Person from Group';
    modifiedEntities: {};
    parameters: removePersonFromGroup.ParamsDefinition;
    rid: 'ri.action.remove-person-from-group';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'remove-person-from-group';

    signatures: removePersonFromGroup.Signatures;
  };
  apiName: 'removePersonFromGroup';
  type: 'action';
  unsanitizedApiName: 'remove-person-from-group';
  osdkMetadata: typeof $osdkMetadata;
}

export const removePersonFromGroup: removePersonFromGroup = {
  apiName: 'removePersonFromGroup',
  type: 'action',
  unsanitizedApiName: 'remove-person-from-group',
  osdkMetadata: $osdkMetadata,
};
