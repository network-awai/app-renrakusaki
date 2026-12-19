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

export namespace restorePerson {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Person>;
    };
  };

  /**
   * Restore a trashed contact.
   */
  export interface Params {
    readonly objectToModifyParameter: ActionParam.ObjectType<Person>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Restore a trashed contact.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: restorePerson.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<restorePerson.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Restore a trashed contact.
 * @param {ActionParam.ObjectType<Person>} objectToModifyParameter
 */
export interface restorePerson extends ActionDefinition<restorePerson.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'restorePerson';
    description: 'Restore a trashed contact.';
    displayName: 'Restore Person';
    modifiedEntities: {
      Person: {
        created: false;
        modified: true;
      };
    };
    parameters: restorePerson.ParamsDefinition;
    rid: 'ri.action.restore-person';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'restore-person';

    signatures: restorePerson.Signatures;
  };
  apiName: 'restorePerson';
  type: 'action';
  unsanitizedApiName: 'restore-person';
  osdkMetadata: typeof $osdkMetadata;
}

export const restorePerson: restorePerson = {
  apiName: 'restorePerson',
  type: 'action',
  unsanitizedApiName: 'restore-person',
  osdkMetadata: $osdkMetadata,
};
