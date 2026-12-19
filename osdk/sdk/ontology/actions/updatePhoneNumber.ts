import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { PhoneNumber } from '../objects/PhoneNumber.js';

export namespace updatePhoneNumber {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    e164: {
      displayName: 'E164';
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
      type: ActionMetadata.DataType.Object<PhoneNumber>;
    };
  };

  /**
   * Change a PhoneNumber.
   */
  export interface Params {
    readonly e164?: ActionParam.PrimitiveType<'string'> | null;

    readonly isPrimary?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly label?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<PhoneNumber>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Change a PhoneNumber.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updatePhoneNumber.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updatePhoneNumber.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Change a PhoneNumber.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [e164]
 * @param {ActionParam.PrimitiveType<"boolean">} [isPrimary]
 * @param {ActionParam.PrimitiveType<"string">} [label]
 * @param {ActionParam.ObjectType<PhoneNumber>} objectToModifyParameter
 */
export interface updatePhoneNumber extends ActionDefinition<updatePhoneNumber.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updatePhoneNumber';
    description: 'Change a PhoneNumber.';
    displayName: 'Update PhoneNumber';
    modifiedEntities: {
      PhoneNumber: {
        created: false;
        modified: true;
      };
    };
    parameters: updatePhoneNumber.ParamsDefinition;
    rid: 'ri.action.update-phone-number';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-phone-number';

    signatures: updatePhoneNumber.Signatures;
  };
  apiName: 'updatePhoneNumber';
  type: 'action';
  unsanitizedApiName: 'update-phone-number';
  osdkMetadata: typeof $osdkMetadata;
}

export const updatePhoneNumber: updatePhoneNumber = {
  apiName: 'updatePhoneNumber',
  type: 'action',
  unsanitizedApiName: 'update-phone-number',
  osdkMetadata: $osdkMetadata,
};
