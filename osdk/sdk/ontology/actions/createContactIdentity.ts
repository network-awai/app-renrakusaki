import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createContactIdentity {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    did: {
      displayName: 'Did';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    handle: {
      displayName: 'Handle';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isActive: {
      displayName: 'IsActive';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    registrationTimestamp: {
      displayName: 'RegistrationTimestamp';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    trustScore: {
      displayName: 'TrustScore';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
  };

  /**
   * Create a ContactIdentity.
   */
  export interface Params {
    readonly did?: ActionParam.PrimitiveType<'string'> | null;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly handle: ActionParam.PrimitiveType<'string'>;

    readonly isActive: ActionParam.PrimitiveType<'boolean'>;

    readonly registrationTimestamp: ActionParam.PrimitiveType<'timestamp'>;

    readonly trustScore?: ActionParam.PrimitiveType<'double'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a ContactIdentity.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createContactIdentity.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createContactIdentity.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a ContactIdentity.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [did]
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} handle
 * @param {ActionParam.PrimitiveType<"boolean">} isActive
 * @param {ActionParam.PrimitiveType<"timestamp">} registrationTimestamp
 * @param {ActionParam.PrimitiveType<"double">} [trustScore]
 */
export interface createContactIdentity extends ActionDefinition<createContactIdentity.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createContactIdentity';
    description: 'Create a ContactIdentity.';
    displayName: 'Create ContactIdentity';
    modifiedEntities: {
      ContactIdentity: {
        created: true;
        modified: false;
      };
    };
    parameters: createContactIdentity.ParamsDefinition;
    rid: 'ri.action.create-contact-identity';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-contact-identity';

    signatures: createContactIdentity.Signatures;
  };
  apiName: 'createContactIdentity';
  type: 'action';
  unsanitizedApiName: 'create-contact-identity';
  osdkMetadata: typeof $osdkMetadata;
}

export const createContactIdentity: createContactIdentity = {
  apiName: 'createContactIdentity',
  type: 'action',
  unsanitizedApiName: 'create-contact-identity',
  osdkMetadata: $osdkMetadata,
};
