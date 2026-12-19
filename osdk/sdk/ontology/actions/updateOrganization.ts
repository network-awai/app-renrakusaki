import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Organization } from '../objects/Organization.js';

export namespace updateOrganization {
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
      nullable: true;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Organization>;
    };
  };

  /**
   * Change a Organization.
   */
  export interface Params {
    readonly department?: ActionParam.PrimitiveType<'string'> | null;

    readonly domain?: ActionParam.PrimitiveType<'string'> | null;

    readonly name?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<Organization>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Change a Organization.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateOrganization.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateOrganization.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Change a Organization.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [department]
 * @param {ActionParam.PrimitiveType<"string">} [domain]
 * @param {ActionParam.PrimitiveType<"string">} [name]
 * @param {ActionParam.ObjectType<Organization>} objectToModifyParameter
 */
export interface updateOrganization extends ActionDefinition<updateOrganization.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateOrganization';
    description: 'Change a Organization.';
    displayName: 'Update Organization';
    modifiedEntities: {
      Organization: {
        created: false;
        modified: true;
      };
    };
    parameters: updateOrganization.ParamsDefinition;
    rid: 'ri.action.update-organization';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-organization';

    signatures: updateOrganization.Signatures;
  };
  apiName: 'updateOrganization';
  type: 'action';
  unsanitizedApiName: 'update-organization';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateOrganization: updateOrganization = {
  apiName: 'updateOrganization',
  type: 'action',
  unsanitizedApiName: 'update-organization',
  osdkMetadata: $osdkMetadata,
};
