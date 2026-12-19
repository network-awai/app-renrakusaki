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

export namespace updatePerson {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    displayName: {
      displayName: 'DisplayName';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    familyName: {
      displayName: 'FamilyName';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    givenName: {
      displayName: 'GivenName';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    identityId: {
      description: 'Network identity of this person, if they are on the Awai network.';
      displayName: 'IdentityId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    isStarred: {
      displayName: 'IsStarred';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    jobTitle: {
      displayName: 'JobTitle';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    nickname: {
      displayName: 'Nickname';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    notesCid: {
      description: "Content address of the user's private notes (never inline plaintext).";
      displayName: 'NotesCid';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Person>;
    };
    organizationId: {
      displayName: 'OrganizationId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    photoFileId: {
      displayName: 'PhotoFileId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Change a Person.
   */
  export interface Params {
    readonly displayName?: ActionParam.PrimitiveType<'string'> | null;

    readonly familyName?: ActionParam.PrimitiveType<'string'> | null;

    readonly givenName?: ActionParam.PrimitiveType<'string'> | null;
    /**
     * Network identity of this person, if they are on the Awai network.
     */
    readonly identityId?: ActionParam.PrimitiveType<'string'> | null;

    readonly isStarred?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly jobTitle?: ActionParam.PrimitiveType<'string'> | null;

    readonly nickname?: ActionParam.PrimitiveType<'string'> | null;
    /**
     * Content address of the user's private notes (never inline plaintext).
     */
    readonly notesCid?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<Person>;

    readonly organizationId?: ActionParam.PrimitiveType<'string'> | null;

    readonly photoFileId?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Change a Person.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updatePerson.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updatePerson.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Change a Person.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [displayName]
 * @param {ActionParam.PrimitiveType<"string">} [familyName]
 * @param {ActionParam.PrimitiveType<"string">} [givenName]
 * @param {ActionParam.PrimitiveType<"string">} [identityId] Network identity of this person, if they are on the Awai network.
 * @param {ActionParam.PrimitiveType<"boolean">} [isStarred]
 * @param {ActionParam.PrimitiveType<"string">} [jobTitle]
 * @param {ActionParam.PrimitiveType<"string">} [nickname]
 * @param {ActionParam.PrimitiveType<"string">} [notesCid] Content address of the user's private notes (never inline plaintext).
 * @param {ActionParam.ObjectType<Person>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [organizationId]
 * @param {ActionParam.PrimitiveType<"string">} [photoFileId]
 */
export interface updatePerson extends ActionDefinition<updatePerson.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updatePerson';
    description: 'Change a Person.';
    displayName: 'Update Person';
    modifiedEntities: {
      Person: {
        created: false;
        modified: true;
      };
    };
    parameters: updatePerson.ParamsDefinition;
    rid: 'ri.action.update-person';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-person';

    signatures: updatePerson.Signatures;
  };
  apiName: 'updatePerson';
  type: 'action';
  unsanitizedApiName: 'update-person';
  osdkMetadata: typeof $osdkMetadata;
}

export const updatePerson: updatePerson = {
  apiName: 'updatePerson',
  type: 'action',
  unsanitizedApiName: 'update-person',
  osdkMetadata: $osdkMetadata,
};
