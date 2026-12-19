import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/client';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Person } from '../objects/Person.js';

export namespace findPersonByEmail {
  export interface Signature {
    /**
     * Active people owning an email address (case-insensitive).
     */
    (query: findPersonByEmail.Parameters): Promise<findPersonByEmail.ReturnType>;
  }

  export interface Parameters {
    /**
     *   description: Email address
     */
    readonly address: QueryParam.PrimitiveType<'string'>;
  }

  export type ReturnType = QueryResult.ObjectSetType<Person>;
}

/**
 * Active people owning an email address (case-insensitive).
 */
export interface findPersonByEmail
  extends QueryDefinition<findPersonByEmail.Signature>, VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'findPersonByEmail';
    description: 'Active people owning an email address (case-insensitive).';
    displayName: 'Find Person by Email';
    rid: 'ri.function-registry.main.ontology.network-awai-app-renrakusaki-v1.query.findPersonByEmail';
    type: 'query';
    version: '1.0.0';
    isFixedVersion: false;
    parameters: {
      /**
       *   description: Email address
       */
      address: {
        description: 'Email address';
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
    signature: findPersonByEmail.Signature;
  };
  apiName: 'findPersonByEmail';
  type: 'query';
  version: '1.0.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * Active people owning an email address (case-insensitive).
 */
export const findPersonByEmail: findPersonByEmail = {
  apiName: 'findPersonByEmail',
  type: 'query',
  version: '1.0.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
