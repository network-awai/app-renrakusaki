import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/client';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Person } from '../objects/Person.js';

export namespace membersOfGroup {
  export interface Signature {
    /**
     * Active people in a contact group, ordered by display name.
     */
    (query: membersOfGroup.Parameters): Promise<membersOfGroup.ReturnType>;
  }

  export interface Parameters {
    /**
     *   description: ContactGroup primary key
     */
    readonly groupId: QueryParam.PrimitiveType<'string'>;
  }

  export type ReturnType = QueryResult.ObjectSetType<Person>;
}

/**
 * Active people in a contact group, ordered by display name.
 */
export interface membersOfGroup
  extends QueryDefinition<membersOfGroup.Signature>, VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'membersOfGroup';
    description: 'Active people in a contact group, ordered by display name.';
    displayName: 'Members of Group';
    rid: 'ri.function-registry.main.ontology.network-awai-app-renrakusaki-v1.query.membersOfGroup';
    type: 'query';
    version: '1.0.0';
    isFixedVersion: false;
    parameters: {
      /**
       *   description: ContactGroup primary key
       */
      groupId: {
        description: 'ContactGroup primary key';
        nullable: false;
        type: 'string';
      };
    };
    output: {
      nullable: false;
      objectSet: 'Person';
      type: 'objectSet';
      __OsdkTargetType?: Person;
    };
    signature: membersOfGroup.Signature;
  };
  apiName: 'membersOfGroup';
  type: 'query';
  version: '1.0.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * Active people in a contact group, ordered by display name.
 */
export const membersOfGroup: membersOfGroup = {
  apiName: 'membersOfGroup',
  type: 'query',
  version: '1.0.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
