import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace sharePerson {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    consentId: {
      displayName: 'ConsentId';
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
    recipientAddress: {
      displayName: 'RecipientAddress';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    shareId: {
      displayName: 'ShareId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Queue sharing a contact card with an outside recipient. External transmission: requires a matching, unexpired, single-use TransmissionConsent. [external transmission: KOTOBA-164 explicit-per-action consent required]
   */
  export interface Params {
    readonly consentId: ActionParam.PrimitiveType<'string'>;

    readonly personId: ActionParam.PrimitiveType<'string'>;

    readonly recipientAddress: ActionParam.PrimitiveType<'string'>;

    readonly shareId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Queue sharing a contact card with an outside recipient. External transmission: requires a matching, unexpired, single-use TransmissionConsent. [external transmission: KOTOBA-164 explicit-per-action consent required]
     */
    applyAction<OP extends ApplyActionOptions>(
      args: sharePerson.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<sharePerson.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Queue sharing a contact card with an outside recipient. External transmission: requires a matching, unexpired, single-use TransmissionConsent. [external transmission: KOTOBA-164 explicit-per-action consent required]
 * @param {ActionParam.PrimitiveType<"string">} consentId
 * @param {ActionParam.PrimitiveType<"string">} personId
 * @param {ActionParam.PrimitiveType<"string">} recipientAddress
 * @param {ActionParam.PrimitiveType<"string">} shareId
 */
export interface sharePerson extends ActionDefinition<sharePerson.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'sharePerson';
    description: 'Queue sharing a contact card with an outside recipient. External transmission: requires a matching, unexpired, single-use TransmissionConsent. [external transmission: KOTOBA-164 explicit-per-action consent required]';
    displayName: 'Share Contact';
    modifiedEntities: {
      ContactShare: {
        created: true;
        modified: false;
      };
    };
    parameters: sharePerson.ParamsDefinition;
    rid: 'ri.action.share-person';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'share-person';

    signatures: sharePerson.Signatures;
  };
  apiName: 'sharePerson';
  type: 'action';
  unsanitizedApiName: 'share-person';
  osdkMetadata: typeof $osdkMetadata;
}

export const sharePerson: sharePerson = {
  apiName: 'sharePerson',
  type: 'action',
  unsanitizedApiName: 'share-person',
  osdkMetadata: $osdkMetadata,
};
