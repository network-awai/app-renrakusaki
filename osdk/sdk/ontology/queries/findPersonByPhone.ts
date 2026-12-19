import type { ObjectSpecifier, QueryDefinition, QueryParam, QueryResult, VersionBound } from '@osdk/client';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Person } from '../objects/Person.js';

export namespace findPersonByPhone {
  export interface Signature {
    /**
     * Active people owning a phone number (formatting-insensitive E.164 match).
     */
    (query: findPersonByPhone.Parameters): Promise<findPersonByPhone.ReturnType>;
  }

  export interface Parameters {
    /**
     *   description: Phone number in any common format
     */
    readonly phone: QueryParam.PrimitiveType<'string'>;
  }

  export type ReturnType = QueryResult.ObjectSetType<Person>;
}

/**
 * Active people owning a phone number (formatting-insensitive E.164 match).
 */
export interface findPersonByPhone
  extends QueryDefinition<findPersonByPhone.Signature>, VersionBound<$ExpectedClientVersion> {
  __DefinitionMetadata?: {
    apiName: 'findPersonByPhone';
    description: 'Active people owning a phone number (formatting-insensitive E.164 match).';
    displayName: 'Find Person by Phone';
    rid: 'ri.function-registry.main.ontology.network-awai-app-renrakusaki-v1.query.findPersonByPhone';
    type: 'query';
    version: '1.0.0';
    isFixedVersion: false;
    parameters: {
      /**
       *   description: Phone number in any common format
       */
      phone: {
        description: 'Phone number in any common format';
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
    signature: findPersonByPhone.Signature;
  };
  apiName: 'findPersonByPhone';
  type: 'query';
  version: '1.0.0';
  osdkMetadata: typeof $osdkMetadata;
}

/**
 * Active people owning a phone number (formatting-insensitive E.164 match).
 */
export const findPersonByPhone: findPersonByPhone = {
  apiName: 'findPersonByPhone',
  type: 'query',
  version: '1.0.0',
  isFixedVersion: false,
  osdkMetadata: $osdkMetadata,
};
