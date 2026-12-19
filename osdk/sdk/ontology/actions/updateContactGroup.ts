import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ContactGroup } from '../objects/ContactGroup.js';

export namespace updateContactGroup {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    description: {
      displayName: 'Description';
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
      type: ActionMetadata.DataType.Object<ContactGroup>;
    };
  };

  /**
   * Change a ContactGroup.
   */
  export interface Params {
    readonly description?: ActionParam.PrimitiveType<'string'> | null;

    readonly name?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<ContactGroup>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Change a ContactGroup.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateContactGroup.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateContactGroup.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Change a ContactGroup.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [description]
 * @param {ActionParam.PrimitiveType<"string">} [name]
 * @param {ActionParam.ObjectType<ContactGroup>} objectToModifyParameter
 */
export interface updateContactGroup extends ActionDefinition<updateContactGroup.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateContactGroup';
    description: 'Change a ContactGroup.';
    displayName: 'Update ContactGroup';
    modifiedEntities: {
      ContactGroup: {
        created: false;
        modified: true;
      };
    };
    parameters: updateContactGroup.ParamsDefinition;
    rid: 'ri.action.update-contact-group';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-contact-group';

    signatures: updateContactGroup.Signatures;
  };
  apiName: 'updateContactGroup';
  type: 'action';
  unsanitizedApiName: 'update-contact-group';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateContactGroup: updateContactGroup = {
  apiName: 'updateContactGroup',
  type: 'action',
  unsanitizedApiName: 'update-contact-group',
  osdkMetadata: $osdkMetadata,
};
