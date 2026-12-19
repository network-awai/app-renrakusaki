import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ContactGroup } from '../objects/ContactGroup.js';

export namespace deleteContactGroup {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ContactGroup>;
    };
  };

  /**
   * Delete a ContactGroup.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<ContactGroup>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Delete a ContactGroup.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteContactGroup.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteContactGroup.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Delete a ContactGroup.
 * @param {ActionParam.ObjectType<ContactGroup>} objectToDeleteParameter
 */
export interface deleteContactGroup extends ActionDefinition<deleteContactGroup.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteContactGroup';
    description: 'Delete a ContactGroup.';
    displayName: 'Delete ContactGroup';
    modifiedEntities: {};
    parameters: deleteContactGroup.ParamsDefinition;
    rid: 'ri.action.delete-contact-group';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-contact-group';

    signatures: deleteContactGroup.Signatures;
  };
  apiName: 'deleteContactGroup';
  type: 'action';
  unsanitizedApiName: 'delete-contact-group';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteContactGroup: deleteContactGroup = {
  apiName: 'deleteContactGroup',
  type: 'action',
  unsanitizedApiName: 'delete-contact-group',
  osdkMetadata: $osdkMetadata,
};
