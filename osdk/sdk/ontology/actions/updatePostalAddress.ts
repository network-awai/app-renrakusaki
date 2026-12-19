import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { PostalAddress } from '../objects/PostalAddress.js';

export namespace updatePostalAddress {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    countryCode: {
      displayName: 'CountryCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    label: {
      displayName: 'Label';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    locality: {
      displayName: 'Locality';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<PostalAddress>;
    };
    postalCode: {
      displayName: 'PostalCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    region: {
      displayName: 'Region';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    streetAddress: {
      displayName: 'StreetAddress';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Change a PostalAddress.
   */
  export interface Params {
    readonly countryCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly label?: ActionParam.PrimitiveType<'string'> | null;

    readonly locality?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<PostalAddress>;

    readonly postalCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly region?: ActionParam.PrimitiveType<'string'> | null;

    readonly streetAddress?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Change a PostalAddress.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updatePostalAddress.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updatePostalAddress.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Change a PostalAddress.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [countryCode]
 * @param {ActionParam.PrimitiveType<"string">} [label]
 * @param {ActionParam.PrimitiveType<"string">} [locality]
 * @param {ActionParam.ObjectType<PostalAddress>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [postalCode]
 * @param {ActionParam.PrimitiveType<"string">} [region]
 * @param {ActionParam.PrimitiveType<"string">} [streetAddress]
 */
export interface updatePostalAddress extends ActionDefinition<updatePostalAddress.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updatePostalAddress';
    description: 'Change a PostalAddress.';
    displayName: 'Update PostalAddress';
    modifiedEntities: {
      PostalAddress: {
        created: false;
        modified: true;
      };
    };
    parameters: updatePostalAddress.ParamsDefinition;
    rid: 'ri.action.update-postal-address';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-postal-address';

    signatures: updatePostalAddress.Signatures;
  };
  apiName: 'updatePostalAddress';
  type: 'action';
  unsanitizedApiName: 'update-postal-address';
  osdkMetadata: typeof $osdkMetadata;
}

export const updatePostalAddress: updatePostalAddress = {
  apiName: 'updatePostalAddress',
  type: 'action',
  unsanitizedApiName: 'update-postal-address',
  osdkMetadata: $osdkMetadata,
};
