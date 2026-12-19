import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createPerson {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    displayName: {
      displayName: 'DisplayName';
      multiplicity: false;
      nullable: false;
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
    organizationId: {
      displayName: 'OrganizationId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    personId: {
      displayName: 'PersonId';
      multiplicity: false;
      nullable: false;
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
   * Create a Person.
   */
  export interface Params {
    readonly displayName: ActionParam.PrimitiveType<'string'>;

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

    readonly organizationId?: ActionParam.PrimitiveType<'string'> | null;

    readonly personId: ActionParam.PrimitiveType<'string'>;

    readonly photoFileId?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a Person.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createPerson.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createPerson.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a Person.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} displayName
 * @param {ActionParam.PrimitiveType<"string">} [familyName]
 * @param {ActionParam.PrimitiveType<"string">} [givenName]
 * @param {ActionParam.PrimitiveType<"string">} [identityId] Network identity of this person, if they are on the Awai network.
 * @param {ActionParam.PrimitiveType<"boolean">} [isStarred]
 * @param {ActionParam.PrimitiveType<"string">} [jobTitle]
 * @param {ActionParam.PrimitiveType<"string">} [nickname]
 * @param {ActionParam.PrimitiveType<"string">} [notesCid] Content address of the user's private notes (never inline plaintext).
 * @param {ActionParam.PrimitiveType<"string">} [organizationId]
 * @param {ActionParam.PrimitiveType<"string">} personId
 * @param {ActionParam.PrimitiveType<"string">} [photoFileId]
 */
export interface createPerson extends ActionDefinition<createPerson.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createPerson';
    description: 'Create a Person.';
    displayName: 'Create Person';
    modifiedEntities: {
      Person: {
        created: true;
        modified: false;
      };
    };
    parameters: createPerson.ParamsDefinition;
    rid: 'ri.action.create-person';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-person';

    signatures: createPerson.Signatures;
  };
  apiName: 'createPerson';
  type: 'action';
  unsanitizedApiName: 'create-person';
  osdkMetadata: typeof $osdkMetadata;
}

export const createPerson: createPerson = {
  apiName: 'createPerson',
  type: 'action',
  unsanitizedApiName: 'create-person',
  osdkMetadata: $osdkMetadata,
};
