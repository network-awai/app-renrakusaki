// Emits @osdk/maker definitions from a kit UserModel (see oac-kit.mts). Imported only by Maker entry files.
import {
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineDeleteObjectAction,
  defineLink,
  defineModifyObjectAction,
  defineObject,
  importOntologyEntity,
} from "@osdk/maker";
import { NOW, type ActionSpec, type ObjectSpec, type PropSpec, type UserModel } from "./oac-kit.mts";

type ParamConfig = Record<string, unknown>;

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({ label: value, value: { type: "string" as const, string: value } })),
});

function paramConfig(spec: PropSpec, required: boolean): ParamConfig {
  const base = spec.array ? `${spec.kind}List` : spec.kind;
  return {
    customParameterType: base,
    required,
    ...(spec.enum && !spec.array ? { allowedValues: oneOf(spec.enum) } : {}),
    ...(spec.description ? { description: spec.description } : {}),
  };
}

function staticValue(value: unknown): unknown {
  if (typeof value === "boolean") return { type: "staticValue", staticValue: { type: "boolean", boolean: value } };
  if (typeof value === "number") return { type: "staticValue", staticValue: { type: "integer", integer: value } };
  return { type: "staticValue", staticValue: { type: "string", string: String(value) } };
}

function actionShape(object: ObjectSpec, action: ActionSpec) {
  const props = Object.entries(object.properties).filter(([name]) => name !== object.primaryKey);
  const paramNames =
    action.params ?? props.filter(([name, spec]) => !spec.system && !(name in (action.set ?? {}))).map(([name]) => name);
  const params = new Set(paramNames);
  const parameterConfiguration: Record<string, ParamConfig> = {};
  if (action.kind === "create") {
    parameterConfiguration[object.primaryKey] = { customParameterType: "string", required: true };
  }
  for (const name of paramNames) {
    const spec = object.properties[name];
    const required = action.kind === "create" ? Boolean(spec.required) : (action.requiredParams ?? []).includes(name);
    parameterConfiguration[name] = paramConfig(spec, required);
  }
  const nonParameterMappings: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(action.set ?? {})) {
    nonParameterMappings[name] = value === NOW ? { type: "currentTime" } : staticValue(value);
  }
  if (object.properties.updatedAt) nonParameterMappings.updatedAt = { type: "currentTime" };
  if (action.kind === "create" && object.properties.createdAt) nonParameterMappings.createdAt = { type: "currentTime" };
  const excludedProperties = props.map(([name]) => name).filter((name) => !params.has(name) && !(name in nonParameterMappings));
  return { parameterConfiguration, nonParameterMappings, excludedProperties };
}

export function emitUserOntology(model: UserModel, declared: Readonly<Record<string, ObjectType>> = {}) {
  const handles: Record<string, ObjectType> = { ...declared };

  for (const ext of model.externalObjects) {
    const entity = {
      __type: OntologyEntityTypeEnum.OBJECT_TYPE,
      apiName: ext.apiName,
      displayName: ext.displayName,
      pluralDisplayName: ext.pluralDisplayName,
      primaryKeyPropertyApiName: ext.primaryKey,
      titlePropertyApiName: ext.title,
      properties: Object.entries(ext.properties).map(([apiName, type]) => ({ apiName, type, displayName: apiName })),
    };
    importOntologyEntity(entity as unknown as Parameters<typeof importOntologyEntity>[0]);
    handles[ext.apiName] = entity as unknown as ObjectType;
  }

  for (const o of model.objects) {
    if (o.declaredInOntology) {
      if (!handles[o.apiName]) throw new Error(`declaredInOntology object ${o.apiName} has no handle`);
      continue;
    }
    handles[o.apiName] = (defineObject as unknown as (d: unknown) => ObjectType)({
      apiName: o.apiName,
      displayName: o.displayName,
      pluralDisplayName: o.pluralDisplayName,
      description: o.description,
      primaryKeyPropertyApiName: o.primaryKey,
      titlePropertyApiName: o.title,
      properties: Object.fromEntries(
        Object.entries(o.properties).map(([name, spec]) => [
          name,
          { type: spec.kind, ...(spec.array ? { array: true } : {}), ...(spec.description ? { description: spec.description } : {}) },
        ]),
      ),
    });
  }

  for (const l of model.links) {
    defineLink({
      apiName: l.apiName,
      one: {
        object: handles[l.one],
        metadata: { apiName: l.oneToManyName, displayName: l.oneToManyName, pluralDisplayName: l.oneToManyName, visibility: "NORMAL" },
      },
      toMany: {
        object: handles[l.many],
        metadata: { apiName: l.manyToOneName, displayName: l.manyToOneName, pluralDisplayName: l.manyToOneName, visibility: "NORMAL" },
      },
      manyForeignKeyProperty: l.foreignKey,
    });
  }

  for (const a of model.actions) {
    const object = model.objects.find((o) => o.apiName === a.objectType);
    if (!object) throw new Error(`action ${a.apiName} targets unknown object ${a.objectType}`);
    const common = {
      objectType: handles[a.objectType],
      apiName: a.apiName,
      displayName: a.displayName,
      description:
        a.description +
        (a.derive ? " [function-backed: some fields are derived from linked objects]" : "") +
        (a.externalTransmission ? " [external transmission: KOTOBA-164 explicit-per-action consent required]" : ""),
      status: "active" as const,
    };
    if (a.kind === "delete") {
      defineDeleteObjectAction(common);
      continue;
    }
    const shape = actionShape(object, a);
    const def = {
      ...common,
      parameterConfiguration: shape.parameterConfiguration,
      nonParameterMappings: shape.nonParameterMappings,
      excludedProperties: shape.excludedProperties,
    } as unknown as Parameters<typeof defineCreateObjectAction>[0];
    if (a.kind === "create") defineCreateObjectAction({ ...def, primaryKeyOption: "userInput" });
    else defineModifyObjectAction(def);
  }

  return handles;
}
