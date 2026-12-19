import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { EmailAddress } from '../objects/EmailAddress.js';

export namespace updateEmailAddress {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    address: {
      displayName: 'Address';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    isPrimary: {
      displayName: 'IsPrimary';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    label: {
      displayName: 'Label';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<EmailAddress>;
    };
  };

  /**
   * Change a EmailAddress.
   */
  export interface Params {
    readonly address?: ActionParam.PrimitiveType<'string'> | null;

    readonly isPrimary?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly label?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<EmailAddress>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Change a EmailAddress.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateEmailAddress.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateEmailAddress.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Change a EmailAddress.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [address]
 * @param {ActionParam.PrimitiveType<"boolean">} [isPrimary]
 * @param {ActionParam.PrimitiveType<"string">} [label]
 * @param {ActionParam.ObjectType<EmailAddress>} objectToModifyParameter
 */
export interface updateEmailAddress extends ActionDefinition<updateEmailAddress.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateEmailAddress';
    description: 'Change a EmailAddress.';
    displayName: 'Update EmailAddress';
    modifiedEntities: {
      EmailAddress: {
        created: false;
        modified: true;
      };
    };
    parameters: updateEmailAddress.ParamsDefinition;
    rid: 'ri.action.update-email-address';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-email-address';

    signatures: updateEmailAddress.Signatures;
  };
  apiName: 'updateEmailAddress';
  type: 'action';
  unsanitizedApiName: 'update-email-address';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateEmailAddress: updateEmailAddress = {
  apiName: 'updateEmailAddress',
  type: 'action',
  unsanitizedApiName: 'update-email-address',
  osdkMetadata: $osdkMetadata,
};
