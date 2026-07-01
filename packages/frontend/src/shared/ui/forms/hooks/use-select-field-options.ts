import { useMemo } from "react";
import { LeafField } from "@/features/schema-form/types";

type Option = { value: string; label: string };

interface NodeLike {
  id: string;
  type?: string;
  parentId?: string;
  data?: {
    name?: string;
    label?: string;
    states?: Array<{ id: string; name?: string; [key: string]: unknown }>;
    distributionType?: string;
    [key: string]: unknown;
  };
}

function getEntityName(node: NodeLike | null | undefined): string {
  const name = node?.data?.name;

  if (typeof name === "string" && name.trim().length > 0) {
    return name;
  }

  return node?.id ?? "Entity";
}

function getStateName(state: { id: string; name?: string; [key: string]: unknown } | null | undefined): string {
  const name = state?.name;

  if (typeof name === "string" && name.trim().length > 0) {
    return name;
  }

  return state?.id ?? "State";
}

function getEntityStates(entityNode: NodeLike | null | undefined, prefix: string): Option[] {
  const states = entityNode?.data?.states || [];

  return states.map((state) => ({
    value: state.id,
    label: `[${prefix}] ${getStateName(state)}`,
  }));
}

export function useSelectFieldOptions(
  field: LeafField,
  data: Record<string, unknown>,
  context: {
    getNodes?: () => NodeLike[];
    nodeId?: string;
  } | undefined,
) {
  const nodes = typeof context?.getNodes === "function" ? context.getNodes() : [];

  const options = useMemo(() => {
    let opt = (field.type === "select" && Array.isArray(field.props?.options))
      ? (field.props.options as Option[])
      : [];
    /**
   * TARGET ENTITY SELECT
   */
  if (field.key === "targetEntityId") {
    const entityOptions = nodes
      .filter((n) => n.type === "entityNode")
      .map((n) => ({
        value: n.id,
        label: getEntityName(n),
      }));

    opt = [
      {
        value: "__self__",
        label: "Self",
      },

      ...entityOptions,
    ];
  }

  /**
   * TARGET STATE SELECT
   */
  if (field.key === "effectTargetStateId") {
  const scope = data?.effectTargetStateScope ?? "self";
  const selectedEntityId =
    scope === "target"
      ? (data?.targetEntityId as string) ?? "__self__"
      : context?.nodeId;

  const sourceEntity = nodes.find((n) => n.id === selectedEntityId && n.type === "entityNode") ?? null;
  opt = sourceEntity
    ? getEntityStates(sourceEntity, scope === "self" ? "SELF" : "TARGET")
    : [];
}

  /**
   * VALUE STATE SELECT
   */
  if (field.key === "effectValueStateId") {
    const scope =
      typeof data?.effectValueStateScope === "string"
        ? data.effectValueStateScope
        : "self";

    const selectedTargetEntityId =
      typeof data?.targetEntityId === "string"
        ? data.targetEntityId
        : "__self__";

    const sourceEntity =
      nodes.find((n) => n.id === context?.nodeId && n.type === "entityNode") ??
      null;

    const targetEntity =
      selectedTargetEntityId !== "__self__"
        ? (nodes.find(
            (n) => n.id === selectedTargetEntityId && n.type === "entityNode",
          ) ?? null)
        : sourceEntity;

    if (scope === "self") {
      opt = sourceEntity ? getEntityStates(sourceEntity, "SELF") : [];
    } else {
      opt = targetEntity ? getEntityStates(targetEntity, "TARGET") : [];
    }
  }

  /**
   * CONDITION ENTITY SELECT
   */
  if (field.key === "requiresEntityId") {
    const entityOptions = nodes
      .filter((n) => n.type === "entityNode")
      .map((n) => ({
        value: n.id,
        label: getEntityName(n),
      }));

    opt = [
      {
        value: "__self__",
        label: "Self",
      },

      ...entityOptions,
    ];
  }

  /**
   * CONDITION STATE SELECT
   */
  if (field.key === "requiresStateId") {
  const scope = data?.requiresStateScope ?? "self";
  const selectedEntityId =
    scope === "target"
      ? (data?.targetEntityId as string) ?? "__self__"
      : context?.nodeId; // текущая сущность для self

  const sourceEntity = nodes.find((n) => n.id === selectedEntityId && n.type === "entityNode") ?? null;
  opt = sourceEntity
    ? getEntityStates(sourceEntity, scope === "self" ? "SELF" : "TARGET")
    : [];
}

  /**
   * CONDITION VALUE STATE SELECT
   */
  if (field.key === "requiresValueStateId") {
    const scope =
      typeof data?.requiresValueStateScope === "string"
        ? data.requiresValueStateScope
        : "self";

    const selectedTargetEntityId =
      typeof data?.requiresEntityId === "string"
        ? data.requiresEntityId
        : "__self__";

    const sourceEntity =
      nodes.find((n) => n.id === context?.nodeId && n.type === "entityNode") ??
      null;

    const targetEntity =
      selectedTargetEntityId !== "__self__"
        ? (nodes.find(
            (n) => n.id === selectedTargetEntityId && n.type === "entityNode",
          ) ?? null)
        : sourceEntity;

    if (scope === "self") {
      opt = sourceEntity ? getEntityStates(sourceEntity, "SELF") : [];
    } else {
      opt = targetEntity ? getEntityStates(targetEntity, "TARGET") : [];
    }
  }

  /**
 * TRIGGER EVENT SELECT
 */
if (field.key === "triggerEvent") {
  const sources = nodes.filter(
    (n) => n.type === "sourceNode" && n.data?.distributionType === "deterministic"
  );

  opt = sources.map((source) => {
    // Определяем родительскую сущность, если есть
    let label = source.data?.name ?? source.id;
    if (source.parentId) {
      const parentNode = nodes.find((n) => n.id === source.parentId && n.type === "entityNode");
      const parentName = parentNode?.data?.name ?? "?";
      label = `${parentName === "?" ? "" : `${parentName}.`}${label}`;
    }
    return {
      value: source.id,   // сохраняем имя события
      label,
    };
  });
}
    return opt
}, [context?.nodeId, data.effectValueStateScope, data.requiresEntityId, data.requiresValueStateScope, data.targetEntityId, field, nodes]);

  
  return {options};
}