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

export namespace trashPerson {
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
   * Move a contact to the trash (reversible with restore-person).
   */
  export interface Params {
    readonly objectToModifyParameter: ActionParam.ObjectType<Person>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Move a contact to the trash (reversible with restore-person).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: trashPerson.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<trashPerson.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Move a contact to the trash (reversible with restore-person).
 * @param {ActionParam.ObjectType<Person>} objectToModifyParameter
 */
export interface trashPerson extends ActionDefinition<trashPerson.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'trashPerson';
    description: 'Move a contact to the trash (reversible with restore-person).';
    displayName: 'Trash Person';
    modifiedEntities: {
      Person: {
        created: false;
        modified: true;
      };
    };
    parameters: trashPerson.ParamsDefinition;
    rid: 'ri.action.trash-person';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'trash-person';

    signatures: trashPerson.Signatures;
  };
  apiName: 'trashPerson';
  type: 'action';
  unsanitizedApiName: 'trash-person';
  osdkMetadata: typeof $osdkMetadata;
}

export const trashPerson: trashPerson = {
  apiName: 'trashPerson',
  type: 'action',
  unsanitizedApiName: 'trash-person',
  osdkMetadata: $osdkMetadata,
};
