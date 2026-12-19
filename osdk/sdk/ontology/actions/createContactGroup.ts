import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createContactGroup {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    description: {
      displayName: 'Description';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    groupId: {
      displayName: 'GroupId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    kind: {
      displayName: 'Kind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    name: {
      displayName: 'Name';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Create a ContactGroup.
   */
  export interface Params {
    readonly description?: ActionParam.PrimitiveType<'string'> | null;

    readonly groupId: ActionParam.PrimitiveType<'string'>;

    readonly kind: ActionParam.PrimitiveType<'string'>;

    readonly name: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a ContactGroup.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createContactGroup.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createContactGroup.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a ContactGroup.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [description]
 * @param {ActionParam.PrimitiveType<"string">} groupId
 * @param {ActionParam.PrimitiveType<"string">} kind
 * @param {ActionParam.PrimitiveType<"string">} name
 */
export interface createContactGroup extends ActionDefinition<createContactGroup.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createContactGroup';
    description: 'Create a ContactGroup.';
    displayName: 'Create ContactGroup';
    modifiedEntities: {
      ContactGroup: {
        created: true;
        modified: false;
      };
    };
    parameters: createContactGroup.ParamsDefinition;
    rid: 'ri.action.create-contact-group';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-contact-group';

    signatures: createContactGroup.Signatures;
  };
  apiName: 'createContactGroup';
  type: 'action';
  unsanitizedApiName: 'create-contact-group';
  osdkMetadata: typeof $osdkMetadata;
}

export const createContactGroup: createContactGroup = {
  apiName: 'createContactGroup',
  type: 'action',
  unsanitizedApiName: 'create-contact-group',
  osdkMetadata: $osdkMetadata,
};
