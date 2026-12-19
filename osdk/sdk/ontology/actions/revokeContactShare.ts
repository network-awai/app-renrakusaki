import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ContactShare } from '../objects/ContactShare.js';

export namespace revokeContactShare {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ContactShare>;
    };
  };

  /**
   * Revoke a queued contact share before the host transfers it.
   */
  export interface Params {
    readonly objectToModifyParameter: ActionParam.ObjectType<ContactShare>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Revoke a queued contact share before the host transfers it.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: revokeContactShare.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<revokeContactShare.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Revoke a queued contact share before the host transfers it.
 * @param {ActionParam.ObjectType<ContactShare>} objectToModifyParameter
 */
export interface revokeContactShare extends ActionDefinition<revokeContactShare.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'revokeContactShare';
    description: 'Revoke a queued contact share before the host transfers it.';
    displayName: 'Revoke Contact Share';
    modifiedEntities: {
      ContactShare: {
        created: false;
        modified: true;
      };
    };
    parameters: revokeContactShare.ParamsDefinition;
    rid: 'ri.action.revoke-contact-share';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'revoke-contact-share';

    signatures: revokeContactShare.Signatures;
  };
  apiName: 'revokeContactShare';
  type: 'action';
  unsanitizedApiName: 'revoke-contact-share';
  osdkMetadata: typeof $osdkMetadata;
}

export const revokeContactShare: revokeContactShare = {
  apiName: 'revokeContactShare',
  type: 'action',
  unsanitizedApiName: 'revoke-contact-share',
  osdkMetadata: $osdkMetadata,
};
