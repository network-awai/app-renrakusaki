import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ContactIdentity } from '../objects/ContactIdentity.js';

export namespace deleteContactIdentity {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ContactIdentity>;
    };
  };

  /**
   * Delete a ContactIdentity.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<ContactIdentity>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Delete a ContactIdentity.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteContactIdentity.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteContactIdentity.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Delete a ContactIdentity.
 * @param {ActionParam.ObjectType<ContactIdentity>} objectToDeleteParameter
 */
export interface deleteContactIdentity extends ActionDefinition<deleteContactIdentity.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteContactIdentity';
    description: 'Delete a ContactIdentity.';
    displayName: 'Delete ContactIdentity';
    modifiedEntities: {};
    parameters: deleteContactIdentity.ParamsDefinition;
    rid: 'ri.action.delete-contact-identity';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-contact-identity';

    signatures: deleteContactIdentity.Signatures;
  };
  apiName: 'deleteContactIdentity';
  type: 'action';
  unsanitizedApiName: 'delete-contact-identity';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteContactIdentity: deleteContactIdentity = {
  apiName: 'deleteContactIdentity',
  type: 'action',
  unsanitizedApiName: 'delete-contact-identity',
  osdkMetadata: $osdkMetadata,
};
