import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createPhoneNumber {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    e164: {
      displayName: 'E164';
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
    phoneNumberId: {
      displayName: 'PhoneNumberId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Create a PhoneNumber.
   */
  export interface Params {
    readonly e164: ActionParam.PrimitiveType<'string'>;

    readonly isPrimary: ActionParam.PrimitiveType<'boolean'>;

    readonly label: ActionParam.PrimitiveType<'string'>;

    readonly personId: ActionParam.PrimitiveType<'string'>;

    readonly phoneNumberId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a PhoneNumber.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createPhoneNumber.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createPhoneNumber.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a PhoneNumber.
 * @param {ActionParam.PrimitiveType<"string">} e164
 * @param {ActionParam.PrimitiveType<"boolean">} isPrimary
 * @param {ActionParam.PrimitiveType<"string">} label
 * @param {ActionParam.PrimitiveType<"string">} personId
 * @param {ActionParam.PrimitiveType<"string">} phoneNumberId
 */
export interface createPhoneNumber extends ActionDefinition<createPhoneNumber.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createPhoneNumber';
    description: 'Create a PhoneNumber.';
    displayName: 'Create PhoneNumber';
    modifiedEntities: {
      PhoneNumber: {
        created: true;
        modified: false;
      };
    };
    parameters: createPhoneNumber.ParamsDefinition;
    rid: 'ri.action.create-phone-number';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-phone-number';

    signatures: createPhoneNumber.Signatures;
  };
  apiName: 'createPhoneNumber';
  type: 'action';
  unsanitizedApiName: 'create-phone-number';
  osdkMetadata: typeof $osdkMetadata;
}

export const createPhoneNumber: createPhoneNumber = {
  apiName: 'createPhoneNumber',
  type: 'action',
  unsanitizedApiName: 'create-phone-number',
  osdkMetadata: $osdkMetadata,
};
