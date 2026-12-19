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

export namespace mergePersons {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    mergedIntoPersonId: {
      displayName: 'MergedIntoPersonId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Person>;
    };
  };

  /**
   * Merge a duplicate Person into a surviving Person: moves every email, phone, postal address, group membership and share, then marks the duplicate merged.
   */
  export interface Params {
    readonly mergedIntoPersonId: ActionParam.PrimitiveType<'string'>;

    readonly objectToModifyParameter: ActionParam.ObjectType<Person>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Merge a duplicate Person into a surviving Person: moves every email, phone, postal address, group membership and share, then marks the duplicate merged.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: mergePersons.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<mergePersons.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Merge a duplicate Person into a surviving Person: moves every email, phone, postal address, group membership and share, then marks the duplicate merged.
 * @param {ActionParam.PrimitiveType<"string">} mergedIntoPersonId
 * @param {ActionParam.ObjectType<Person>} objectToModifyParameter
 */
export interface mergePersons extends ActionDefinition<mergePersons.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'mergePersons';
    description: 'Merge a duplicate Person into a surviving Person: moves every email, phone, postal address, group membership and share, then marks the duplicate merged.';
    displayName: 'Merge Duplicate People';
    modifiedEntities: {
      Person: {
        created: false;
        modified: true;
      };
    };
    parameters: mergePersons.ParamsDefinition;
    rid: 'ri.action.merge-persons';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'merge-persons';

    signatures: mergePersons.Signatures;
  };
  apiName: 'mergePersons';
  type: 'action';
  unsanitizedApiName: 'merge-persons';
  osdkMetadata: typeof $osdkMetadata;
}

export const mergePersons: mergePersons = {
  apiName: 'mergePersons',
  type: 'action',
  unsanitizedApiName: 'merge-persons',
  osdkMetadata: $osdkMetadata,
};
