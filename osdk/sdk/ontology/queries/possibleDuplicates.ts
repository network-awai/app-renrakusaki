import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/client';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Person } from '../objects/Person.js';

export namespace possibleDuplicates {
  export interface Signature {
    /**
     * Other active people that share a normalized email, phone, or display name with the given person (merge candidates).
     */
    (query: possibleDuplicates.Parameters): Promise<possibleDuplicates.ReturnType>;
  }

  export interface Parameters {
    /**
     *   description: Person primary key
     */
    readonly personId: QueryParam.PrimitiveType<'string'>;
  }

  export type ReturnType = QueryResult.ObjectSetType<Person>;
}

/**
 * Other active people that share a normalized email, phone, or display name with the given person (merge candidates).
 */
export interface possibleDuplicates
  extends QueryDefinition<possibleDuplicates.Signature>, VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'possibleDuplicates';
    description: 'Other active people that share a normalized email, phone, or display name with the given person (merge candidates).';
    displayName: 'Possible Duplicates';
    rid: 'ri.function-registry.main.ontology.network-awai-app-renrakusaki-v1.query.possibleDuplicates';
    type: 'query';
    version: '1.0.0';
    isFixedVersion: false;
    parameters: {
      /**
       *   description: Person primary key
       */
      personId: {
        description: 'Person primary key';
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
    signature: possibleDuplicates.Signature;
  };
  apiName: 'possibleDuplicates';
  type: 'query';
  version: '1.0.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * Other active people that share a normalized email, phone, or display name with the given person (merge candidates).
 */
export const possibleDuplicates: possibleDuplicates = {
  apiName: 'possibleDuplicates',
  type: 'query',
  version: '1.0.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
