import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createEmailAddress {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    address: {
      displayName: 'Address';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    emailAddressId: {
      displayName: 'EmailAddressId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isPrimary: {
      displayName: 'IsPrimary';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    label: {
      displayName: 'Label';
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
  };

  /**
   * Create a EmailAddress.
   */
  export interface Params {
    readonly address: ActionParam.PrimitiveType<'string'>;

    readonly emailAddressId: ActionParam.PrimitiveType<'string'>;

    readonly isPrimary: ActionParam.PrimitiveType<'boolean'>;

    readonly label: ActionParam.PrimitiveType<'string'>;

    readonly personId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a EmailAddress.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createEmailAddress.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createEmailAddress.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a EmailAddress.
 * @param {ActionParam.PrimitiveType<"string">} address
 * @param {ActionParam.PrimitiveType<"string">} emailAddressId
 * @param {ActionParam.PrimitiveType<"boolean">} isPrimary
 * @param {ActionParam.PrimitiveType<"string">} label
 * @param {ActionParam.PrimitiveType<"string">} personId
 */
export interface createEmailAddress extends ActionDefinition<createEmailAddress.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createEmailAddress';
    description: 'Create a EmailAddress.';
    displayName: 'Create EmailAddress';
    modifiedEntities: {
      EmailAddress: {
        created: true;
        modified: false;
      };
    };
    parameters: createEmailAddress.ParamsDefinition;
    rid: 'ri.action.create-email-address';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-email-address';

    signatures: createEmailAddress.Signatures;
  };
  apiName: 'createEmailAddress';
  type: 'action';
  unsanitizedApiName: 'create-email-address';
  osdkMetadata: typeof $osdkMetadata;
}

export const createEmailAddress: createEmailAddress = {
  apiName: 'createEmailAddress',
  type: 'action',
  unsanitizedApiName: 'create-email-address',
  osdkMetadata: $osdkMetadata,
};
