import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace grantTransmissionConsent {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actionScope: {
      displayName: 'ActionScope';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    consentId: {
      displayName: 'ConsentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    expiresAt: {
      displayName: 'ExpiresAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    recipientSetSha256: {
      displayName: 'RecipientSetSha256';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Record the user's explicit single-use consent for one external transmission to an exact recipient set (KOTOBA-164).
   */
  export interface Params {
    readonly actionScope: ActionParam.PrimitiveType<'string'>;

    readonly consentId: ActionParam.PrimitiveType<'string'>;

    readonly expiresAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly recipientSetSha256: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record the user's explicit single-use consent for one external transmission to an exact recipient set (KOTOBA-164).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: grantTransmissionConsent.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<grantTransmissionConsent.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record the user's explicit single-use consent for one external transmission to an exact recipient set (KOTOBA-164).
 * @param {ActionParam.PrimitiveType<"string">} actionScope
 * @param {ActionParam.PrimitiveType<"string">} consentId
 * @param {ActionParam.PrimitiveType<"timestamp">} expiresAt
 * @param {ActionParam.PrimitiveType<"string">} recipientSetSha256
 */
export interface grantTransmissionConsent extends ActionDefinition<grantTransmissionConsent.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'grantTransmissionConsent';
    description: "Record the user's explicit single-use consent for one external transmission to an exact recipient set (KOTOBA-164).";
    displayName: 'Grant Transmission Consent';
    modifiedEntities: {
      TransmissionConsent: {
        created: true;
        modified: false;
      };
    };
    parameters: grantTransmissionConsent.ParamsDefinition;
    rid: 'ri.action.grant-transmission-consent';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'grant-transmission-consent';

    signatures: grantTransmissionConsent.Signatures;
  };
  apiName: 'grantTransmissionConsent';
  type: 'action';
  unsanitizedApiName: 'grant-transmission-consent';
  osdkMetadata: typeof $osdkMetadata;
}

export const grantTransmissionConsent: grantTransmissionConsent = {
  apiName: 'grantTransmissionConsent',
  type: 'action',
  unsanitizedApiName: 'grant-transmission-consent',
  osdkMetadata: $osdkMetadata,
};
