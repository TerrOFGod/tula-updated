import { useMemo } from "react";

type Option = { value: string; label: string };

interface NodeLike {
  id: string;
  type?: string;
  data?: {
    name?: string;
    states?: Array<{ id: string; name?: string; [key: string]: unknown }>;
    [key: string]: unknown;
  };
}

function getEntityName(node: NodeLike | null | undefined): string {
  const name = node?.data?.name;
  return typeof name === "string" && name.trim() ? name : node?.id ?? "Entity";
}

function getStateName(state: { id: string; name?: string; [key: string]: unknown } | null | undefined): string {
  const name = state?.name;
  return typeof name === "string" && name.trim() ? name : state?.id ?? "State";
}

function getEntityStates(entityNode: NodeLike | null | undefined, prefix: string): Option[] {
  const states = entityNode?.data?.states || [];
  return states.map((state) => ({
    value: state.id,
    label: `[${prefix}] ${getStateName(state)}`,
  }));
}

export function useEntityFieldOptions(
  fieldKey: string,
  data: Record<string, unknown>,
  context: {
    getNodes?: () => NodeLike[];
    nodeId?: string;
  } | undefined,
): Option[] {
  const nodes = typeof context?.getNodes === "function" ? context.getNodes() : [];
  const currentEntityId = context?.nodeId;

  return useMemo(() => {
    // TARGET ENTITY SELECT
    if (fieldKey === "targetEntityId") {
      const entityOptions = nodes
        .filter((n) => n.type === "entityNode")
        .map((n) => ({ value: n.id, label: getEntityName(n) }));
      return [
        { value: "__self__", label: "Self" },
        ...entityOptions,
      ];
    }

    // TARGET STATE SELECT
    if (fieldKey === "effectTargetStateId") {
      const selectedTargetEntityId = (data?.targetEntityId as string) ?? "__self__";
      const sourceEntity = nodes.find((n) => n.id === currentEntityId && n.type === "entityNode") ?? null;
      const targetEntity =
        selectedTargetEntityId !== "__self__"
          ? nodes.find((n) => n.id === selectedTargetEntityId && n.type === "entityNode") ?? null
          : sourceEntity;
      return targetEntity
        ? getEntityStates(targetEntity, selectedTargetEntityId === "__self__" ? "SELF" : "TARGET")
        : [];
    }

    // VALUE STATE SELECT (для эффектов)
    if (fieldKey === "effectValueStateId") {
      const scope = (data?.effectValueStateScope as string) ?? "self";
      const selectedTargetEntityId = (data?.targetEntityId as string) ?? "__self__";
      const sourceEntity = nodes.find((n) => n.id === currentEntityId && n.type === "entityNode") ?? null;
      const targetEntity =
        selectedTargetEntityId !== "__self__"
          ? nodes.find((n) => n.id === selectedTargetEntityId && n.type === "entityNode") ?? null
          : sourceEntity;
      const entity = scope === "self" ? sourceEntity : targetEntity;
      return entity ? getEntityStates(entity, scope === "self" ? "SELF" : "TARGET") : [];
    }

    // CONDITION ENTITY SELECT
    if (fieldKey === "requiresEntityId") {
      const entityOptions = nodes
        .filter((n) => n.type === "entityNode")
        .map((n) => ({ value: n.id, label: getEntityName(n) }));
      return [
        { value: "__self__", label: "Self" },
        ...entityOptions,
      ];
    }

    // CONDITION STATE SELECT
    if (fieldKey === "requiresStateId") {
      const selectedEntityId = (data?.requiresEntityId as string) ?? "__self__";
      const sourceEntity = nodes.find((n) => n.id === currentEntityId && n.type === "entityNode") ?? null;
      const targetEntity =
        selectedEntityId !== "__self__"
          ? nodes.find((n) => n.id === selectedEntityId && n.type === "entityNode") ?? null
          : sourceEntity;
      return targetEntity
        ? getEntityStates(targetEntity, selectedEntityId === "__self__" ? "SELF" : "TARGET")
        : [];
    }

    // CONDITION VALUE STATE SELECT
    if (fieldKey === "requiresValueStateId") {
      const scope = (data?.requiresValueStateScope as string) ?? "self";
      const selectedEntityId = (data?.requiresEntityId as string) ?? "__self__";
      const sourceEntity = nodes.find((n) => n.id === currentEntityId && n.type === "entityNode") ?? null;
      const targetEntity =
        selectedEntityId !== "__self__"
          ? nodes.find((n) => n.id === selectedEntityId && n.type === "entityNode") ?? null
          : sourceEntity;
      const entity = scope === "self" ? sourceEntity : targetEntity;
      return entity ? getEntityStates(entity, scope === "self" ? "SELF" : "TARGET") : [];
    }

    // По умолчанию – возвращаем статические опции из props (если есть)
    return [];
  }, [fieldKey, data, nodes, currentEntityId]);
}