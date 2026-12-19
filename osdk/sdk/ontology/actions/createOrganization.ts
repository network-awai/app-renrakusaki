import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createOrganization {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    department: {
      displayName: 'Department';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    domain: {
      displayName: 'Domain';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    name: {
      displayName: 'Name';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    organizationId: {
      displayName: 'OrganizationId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Create a Organization.
   */
  export interface Params {
    readonly department?: ActionParam.PrimitiveType<'string'> | null;

    readonly domain?: ActionParam.PrimitiveType<'string'> | null;

    readonly name: ActionParam.PrimitiveType<'string'>;

    readonly organizationId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a Organization.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createOrganization.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createOrganization.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a Organization.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [department]
 * @param {ActionParam.PrimitiveType<"string">} [domain]
 * @param {ActionParam.PrimitiveType<"string">} name
 * @param {ActionParam.PrimitiveType<"string">} organizationId
 */
export interface createOrganization extends ActionDefinition<createOrganization.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createOrganization';
    description: 'Create a Organization.';
    displayName: 'Create Organization';
    modifiedEntities: {
      Organization: {
        created: true;
        modified: false;
      };
    };
    parameters: createOrganization.ParamsDefinition;
    rid: 'ri.action.create-organization';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-organization';

    signatures: createOrganization.Signatures;
  };
  apiName: 'createOrganization';
  type: 'action';
  unsanitizedApiName: 'create-organization';
  osdkMetadata: typeof $osdkMetadata;
}

export const createOrganization: createOrganization = {
  apiName: 'createOrganization',
  type: 'action',
  unsanitizedApiName: 'create-organization',
  osdkMetadata: $osdkMetadata,
};
