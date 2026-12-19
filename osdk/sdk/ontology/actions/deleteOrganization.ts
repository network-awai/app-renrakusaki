import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Organization } from '../objects/Organization.js';

export namespace deleteOrganization {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Organization>;
    };
  };

  /**
   * Delete a Organization.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<Organization>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Delete a Organization.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteOrganization.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteOrganization.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Delete a Organization.
 * @param {ActionParam.ObjectType<Organization>} objectToDeleteParameter
 */
export interface deleteOrganization extends ActionDefinition<deleteOrganization.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteOrganization';
    description: 'Delete a Organization.';
    displayName: 'Delete Organization';
    modifiedEntities: {};
    parameters: deleteOrganization.ParamsDefinition;
    rid: 'ri.action.delete-organization';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-organization';

    signatures: deleteOrganization.Signatures;
  };
  apiName: 'deleteOrganization';
  type: 'action';
  unsanitizedApiName: 'delete-organization';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteOrganization: deleteOrganization = {
  apiName: 'deleteOrganization',
  type: 'action',
  unsanitizedApiName: 'delete-organization',
  osdkMetadata: $osdkMetadata,
};
