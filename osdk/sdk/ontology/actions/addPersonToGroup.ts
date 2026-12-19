import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace addPersonToGroup {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    groupId: {
      displayName: 'GroupId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    membershipId: {
      displayName: 'MembershipId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    personId: {
      displayName: 'PersonId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Add a Person to a ContactGroup.
   */
  export interface Params {
    readonly groupId: ActionParam.PrimitiveType<'string'>;

    readonly membershipId: ActionParam.PrimitiveType<'string'>;

    readonly personId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Add a Person to a ContactGroup.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: addPersonToGroup.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<addPersonToGroup.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Add a Person to a ContactGroup.
 * @param {ActionParam.PrimitiveType<"string">} groupId
 * @param {ActionParam.PrimitiveType<"string">} membershipId
 * @param {ActionParam.PrimitiveType<"string">} personId
 */
export interface addPersonToGroup extends ActionDefinition<addPersonToGroup.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'addPersonToGroup';
    description: 'Add a Person to a ContactGroup.';
    displayName: 'Add Person to Group';
    modifiedEntities: {
      GroupMembership: {
        created: true;
        modified: false;
      };
    };
    parameters: addPersonToGroup.ParamsDefinition;
    rid: 'ri.action.add-person-to-group';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'add-person-to-group';

    signatures: addPersonToGroup.Signatures;
  };
  apiName: 'addPersonToGroup';
  type: 'action';
  unsanitizedApiName: 'add-person-to-group';
  osdkMetadata: typeof $osdkMetadata;
}

export const addPersonToGroup: addPersonToGroup = {
  apiName: 'addPersonToGroup',
  type: 'action',
  unsanitizedApiName: 'add-person-to-group',
  osdkMetadata: $osdkMetadata,
};
