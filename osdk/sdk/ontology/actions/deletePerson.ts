import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Person } from '../objects/Person.js';

export namespace deletePerson {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Person>;
    };
  };

  /**
   * Delete a Person.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<Person>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Delete a Person.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deletePerson.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deletePerson.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Delete a Person.
 * @param {ActionParam.ObjectType<Person>} objectToDeleteParameter
 */
export interface deletePerson extends ActionDefinition<deletePerson.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deletePerson';
    description: 'Delete a Person.';
    displayName: 'Delete Person';
    modifiedEntities: {};
    parameters: deletePerson.ParamsDefinition;
    rid: 'ri.action.delete-person';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-person';

    signatures: deletePerson.Signatures;
  };
  apiName: 'deletePerson';
  type: 'action';
  unsanitizedApiName: 'delete-person';
  osdkMetadata: typeof $osdkMetadata;
}

export const deletePerson: deletePerson = {
  apiName: 'deletePerson',
  type: 'action',
  unsanitizedApiName: 'delete-person',
  osdkMetadata: $osdkMetadata,
};
