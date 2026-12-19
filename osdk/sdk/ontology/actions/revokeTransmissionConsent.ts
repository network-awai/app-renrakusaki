import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { TransmissionConsent } from '../objects/TransmissionConsent.js';

export namespace revokeTransmissionConsent {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<TransmissionConsent>;
    };
  };

  /**
   * Withdraw an unused transmission consent.
   */
  export interface Params {
    readonly objectToModifyParameter: ActionParam.ObjectType<TransmissionConsent>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Withdraw an unused transmission consent.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: revokeTransmissionConsent.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<revokeTransmissionConsent.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Withdraw an unused transmission consent.
 * @param {ActionParam.ObjectType<TransmissionConsent>} objectToModifyParameter
 */
export interface revokeTransmissionConsent extends ActionDefinition<revokeTransmissionConsent.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'revokeTransmissionConsent';
    description: 'Withdraw an unused transmission consent.';
    displayName: 'Revoke Transmission Consent';
    modifiedEntities: {
      TransmissionConsent: {
        created: false;
        modified: true;
      };
    };
    parameters: revokeTransmissionConsent.ParamsDefinition;
    rid: 'ri.action.revoke-transmission-consent';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'revoke-transmission-consent';

    signatures: revokeTransmissionConsent.Signatures;
  };
  apiName: 'revokeTransmissionConsent';
  type: 'action';
  unsanitizedApiName: 'revoke-transmission-consent';
  osdkMetadata: typeof $osdkMetadata;
}

export const revokeTransmissionConsent: revokeTransmissionConsent = {
  apiName: 'revokeTransmissionConsent',
  type: 'action',
  unsanitizedApiName: 'revoke-transmission-consent',
  osdkMetadata: $osdkMetadata,
};
