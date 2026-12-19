import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ContactIdentity } from '../objects/ContactIdentity.js';

export namespace updateContactIdentity {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    did: {
      displayName: 'Did';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    handle: {
      displayName: 'Handle';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    isActive: {
      displayName: 'IsActive';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ContactIdentity>;
    };
    trustScore: {
      displayName: 'TrustScore';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
  };

  /**
   * Change a ContactIdentity.
   */
  export interface Params {
    readonly did?: ActionParam.PrimitiveType<'string'> | null;

    readonly handle?: ActionParam.PrimitiveType<'string'> | null;

    readonly isActive?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<ContactIdentity>;

    readonly trustScore?: ActionParam.PrimitiveType<'double'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Change a ContactIdentity.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateContactIdentity.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateContactIdentity.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Change a ContactIdentity.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [did]
 * @param {ActionParam.PrimitiveType<"string">} [handle]
 * @param {ActionParam.PrimitiveType<"boolean">} [isActive]
 * @param {ActionParam.ObjectType<ContactIdentity>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"double">} [trustScore]
 */
export interface updateContactIdentity extends ActionDefinition<updateContactIdentity.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateContactIdentity';
    description: 'Change a ContactIdentity.';
    displayName: 'Update ContactIdentity';
    modifiedEntities: {
      ContactIdentity: {
        created: false;
        modified: true;
      };
    };
    parameters: updateContactIdentity.ParamsDefinition;
    rid: 'ri.action.update-contact-identity';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-contact-identity';

    signatures: updateContactIdentity.Signatures;
  };
  apiName: 'updateContactIdentity';
  type: 'action';
  unsanitizedApiName: 'update-contact-identity';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateContactIdentity: updateContactIdentity = {
  apiName: 'updateContactIdentity',
  type: 'action',
  unsanitizedApiName: 'update-contact-identity',
  osdkMetadata: $osdkMetadata,
};
