import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { Person } from './Person.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace File {
  export type PropertyKeys = 'fileId';

  export interface Links {
    readonly personPhotos: Person.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     */
    readonly fileId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<File, File.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof File.Props = keyof File.Props,
  > = $Osdk.Instance<File, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof File.Props = keyof File.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface File extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'hozon.File';
  primaryKeyApiName: 'fileId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: File.ObjectSet;
    props: File.Props;
    linksType: File.Links;
    strictProps: File.StrictProps;
    requiredProps: 'fileId';
    apiName: 'hozon.File';
    description: undefined;
    displayName: 'File';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      personPhotos: $ObjectMetadata.Link<Person, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'fileId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       */
      fileId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.hozon.File';
    status: 'ACTIVE';
    titleProperty: 'fileId';
    type: 'object';
    visibility: undefined;
  };
}

export const File = {
  type: 'object',
  apiName: 'hozon.File',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'fileId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.hozon.File',
  },
} satisfies File & { internalDoNotUseMetadata: { rid: string } } as File;
