import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { EmailAddress } from '../objects/EmailAddress.js';

export namespace deleteEmailAddress {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<EmailAddress>;
    };
  };

  /**
   * Delete a EmailAddress.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<EmailAddress>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Delete a EmailAddress.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteEmailAddress.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteEmailAddress.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Delete a EmailAddress.
 * @param {ActionParam.ObjectType<EmailAddress>} objectToDeleteParameter
 */
export interface deleteEmailAddress extends ActionDefinition<deleteEmailAddress.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteEmailAddress';
    description: 'Delete a EmailAddress.';
    displayName: 'Delete EmailAddress';
    modifiedEntities: {};
    parameters: deleteEmailAddress.ParamsDefinition;
    rid: 'ri.action.delete-email-address';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-email-address';

    signatures: deleteEmailAddress.Signatures;
  };
  apiName: 'deleteEmailAddress';
  type: 'action';
  unsanitizedApiName: 'delete-email-address';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteEmailAddress: deleteEmailAddress = {
  apiName: 'deleteEmailAddress',
  type: 'action',
  unsanitizedApiName: 'delete-email-address',
  osdkMetadata: $osdkMetadata,
};
