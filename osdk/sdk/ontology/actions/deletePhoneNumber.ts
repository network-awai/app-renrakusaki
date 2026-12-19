import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { PhoneNumber } from '../objects/PhoneNumber.js';

export namespace deletePhoneNumber {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<PhoneNumber>;
    };
  };

  /**
   * Delete a PhoneNumber.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<PhoneNumber>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Delete a PhoneNumber.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deletePhoneNumber.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deletePhoneNumber.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Delete a PhoneNumber.
 * @param {ActionParam.ObjectType<PhoneNumber>} objectToDeleteParameter
 */
export interface deletePhoneNumber extends ActionDefinition<deletePhoneNumber.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deletePhoneNumber';
    description: 'Delete a PhoneNumber.';
    displayName: 'Delete PhoneNumber';
    modifiedEntities: {};
    parameters: deletePhoneNumber.ParamsDefinition;
    rid: 'ri.action.delete-phone-number';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-phone-number';

    signatures: deletePhoneNumber.Signatures;
  };
  apiName: 'deletePhoneNumber';
  type: 'action';
  unsanitizedApiName: 'delete-phone-number';
  osdkMetadata: typeof $osdkMetadata;
}

export const deletePhoneNumber: deletePhoneNumber = {
  apiName: 'deletePhoneNumber',
  type: 'action',
  unsanitizedApiName: 'delete-phone-number',
  osdkMetadata: $osdkMetadata,
};
