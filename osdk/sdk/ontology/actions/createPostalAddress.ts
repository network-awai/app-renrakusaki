import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createPostalAddress {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    countryCode: {
      displayName: 'CountryCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    label: {
      displayName: 'Label';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    locality: {
      displayName: 'Locality';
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
    postalAddressId: {
      displayName: 'PostalAddressId';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
   * Create a PostalAddress.
   */
  export interface Params {
    readonly countryCode: ActionParam.PrimitiveType<'string'>;

    readonly label: ActionParam.PrimitiveType<'string'>;

    readonly locality: ActionParam.PrimitiveType<'string'>;

    readonly personId: ActionParam.PrimitiveType<'string'>;

    readonly postalAddressId: ActionParam.PrimitiveType<'string'>;

    readonly postalCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly region?: ActionParam.PrimitiveType<'string'> | null;

    readonly streetAddress?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a PostalAddress.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createPostalAddress.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createPostalAddress.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a PostalAddress.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} countryCode
 * @param {ActionParam.PrimitiveType<"string">} label
 * @param {ActionParam.PrimitiveType<"string">} locality
 * @param {ActionParam.PrimitiveType<"string">} personId
 * @param {ActionParam.PrimitiveType<"string">} postalAddressId
 * @param {ActionParam.PrimitiveType<"string">} [postalCode]
 * @param {ActionParam.PrimitiveType<"string">} [region]
 * @param {ActionParam.PrimitiveType<"string">} [streetAddress]
 */
export interface createPostalAddress extends ActionDefinition<createPostalAddress.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createPostalAddress';
    description: 'Create a PostalAddress.';
    displayName: 'Create PostalAddress';
    modifiedEntities: {
      PostalAddress: {
        created: true;
        modified: false;
      };
    };
    parameters: createPostalAddress.ParamsDefinition;
    rid: 'ri.action.create-postal-address';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-postal-address';

    signatures: createPostalAddress.Signatures;
  };
  apiName: 'createPostalAddress';
  type: 'action';
  unsanitizedApiName: 'create-postal-address';
  osdkMetadata: typeof $osdkMetadata;
}

export const createPostalAddress: createPostalAddress = {
  apiName: 'createPostalAddress',
  type: 'action',
  unsanitizedApiName: 'create-postal-address',
  osdkMetadata: $osdkMetadata,
};
