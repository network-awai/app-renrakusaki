import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { PostalAddress } from '../objects/PostalAddress.js';

export namespace deletePostalAddress {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<PostalAddress>;
    };
  };

  /**
   * Delete a PostalAddress.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<PostalAddress>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Delete a PostalAddress.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deletePostalAddress.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deletePostalAddress.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Delete a PostalAddress.
 * @param {ActionParam.ObjectType<PostalAddress>} objectToDeleteParameter
 */
export interface deletePostalAddress extends ActionDefinition<deletePostalAddress.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deletePostalAddress';
    description: 'Delete a PostalAddress.';
    displayName: 'Delete PostalAddress';
    modifiedEntities: {};
    parameters: deletePostalAddress.ParamsDefinition;
    rid: 'ri.action.delete-postal-address';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-postal-address';

    signatures: deletePostalAddress.Signatures;
  };
  apiName: 'deletePostalAddress';
  type: 'action';
  unsanitizedApiName: 'delete-postal-address';
  osdkMetadata: typeof $osdkMetadata;
}

export const deletePostalAddress: deletePostalAddress = {
  apiName: 'deletePostalAddress',
  type: 'action',
  unsanitizedApiName: 'delete-postal-address',
  osdkMetadata: $osdkMetadata,
};
