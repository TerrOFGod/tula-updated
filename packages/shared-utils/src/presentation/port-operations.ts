import { EdgeChannelKind, GraphPresentation, PortDefinition } from '@tula/shared-types';

const CHANNEL_SORT_ORDER: Record<EdgeChannelKind, number> = {
  trigger: 0,
  resource: 1,
  probabilistic: 2,
  modifier: 3,
  implicit_condition: 4,
};

export function sortBlueprintPorts(ports: PortDefinition[]): PortDefinition[] {
  return ports.slice().sort((a, b) => {
    const aExec = a.channelKind === 'trigger' ? 0 : 1;
    const bExec = b.channelKind === 'trigger' ? 0 : 1;
    if (aExec !== bExec) return aExec - bExec;

    const aOrder = a.order ?? 1000;
    const bOrder = b.order ?? 1000;
    if (aOrder !== bOrder) return aOrder - bOrder;

    const aCh = CHANNEL_SORT_ORDER[a.channelKind] ?? 99;
    const bCh = CHANNEL_SORT_ORDER[b.channelKind] ?? 99;
    if (aCh !== bCh) return aCh - bCh;

    const aName = a.customLabel ?? a.label;
    const bName = b.customLabel ?? b.label;
    return aName.localeCompare(bName);
  });
}

export function renameGroupPort(
  presentation: GraphPresentation,
  groupId: string,
  portId: string,
  customLabel: string
): GraphPresentation {
  const trimmed = customLabel.trim();
  const nextLabel = trimmed.length > 0 ? trimmed : undefined;

  const prevCust = presentation.portCustomizations?.[portId] ?? {};
  const nextCustomizations = {
    ...(presentation.portCustomizations ?? {}),
    [portId]: {
      ...prevCust,
      customLabel: nextLabel,
    },
  };

  return {
    ...presentation,
    portCustomizations: nextCustomizations,
    groups: presentation.groups.map((g) => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        ports: g.ports.map((p) => (p.id === portId ? { ...p, customLabel: nextLabel } : p)),
      };
    }),
  };
}

export function reorderGroupPort(
  presentation: GraphPresentation,
  groupId: string,
  portId: string,
  delta: -1 | 1
): GraphPresentation {
  const group = presentation.groups.find((g) => g.id === groupId);
  if (!group) return presentation;
  const target = group.ports.find((p) => p.id === portId);
  if (!target) return presentation;

  const isTargetExec = target.channelKind === 'trigger';
  const sameBucket = sortBlueprintPorts(
    group.ports.filter(
      (p) => p.direction === target.direction && (p.channelKind === 'trigger') === isTargetExec
    )
  );

  const idx = sameBucket.findIndex((p) => p.id === portId);
  const swapIdx = idx + delta;
  if (idx < 0 || swapIdx < 0 || swapIdx >= sameBucket.length) return presentation;

  const reordered = sameBucket.slice();
  const [moved] = reordered.splice(idx, 1);
  reordered.splice(swapIdx, 0, moved);

  const orderMap = new Map<string, number>();
  for (let i = 0; i < reordered.length; i++) {
    orderMap.set(reordered[i].id, (isTargetExec ? 0 : 100) + i);
  }

  const nextCustomizations = { ...(presentation.portCustomizations ?? {}) };
  for (const [pid, ord] of orderMap.entries()) {
    nextCustomizations[pid] = {
      ...(nextCustomizations[pid] ?? {}),
      order: ord,
    };
  }

  return {
    ...presentation,
    portCustomizations: nextCustomizations,
    groups: presentation.groups.map((g) => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        ports: sortBlueprintPorts(
          g.ports.map((p) => (orderMap.has(p.id) ? { ...p, order: orderMap.get(p.id) } : p))
        ),
      };
    }),
  };
}

export function splitGroupPort(
  presentation: GraphPresentation,
  groupId: string,
  portId: string,
  internalNodeId: string,
  newLabel: string
): GraphPresentation {
  const group = presentation.groups.find((g) => g.id === groupId);
  if (!group) return presentation;
  const sourcePort = group.ports.find((p) => p.id === portId);
  if (!sourcePort || !sourcePort.internalNodeIds.includes(internalNodeId)) {
    return presentation;
  }

  const remainingNodeIds = sourcePort.internalNodeIds.filter((id) => id !== internalNodeId);
  if (remainingNodeIds.length === 0) {
    // Only 1 internal node — rename instead of creating empty port
    return renameGroupPort(presentation, groupId, portId, newLabel);
  }

  const cleanLabel = newLabel.trim() || internalNodeId;
  const newPortId = `${groupId}::port::custom::${internalNodeId.replace(/[^a-zA-Z0-9_-]/g, '_')}::${Date.now().toString(36)}`;

  const newPort: PortDefinition = {
    id: newPortId,
    label: cleanLabel,
    customLabel: cleanLabel,
    direction: sourcePort.direction,
    channelKind: sourcePort.channelKind,
    internalNodeIds: [internalNodeId],
    internalEdgeIds: undefined,
    order: (sourcePort.order ?? 100) + 1,
    color: sourcePort.color,
    isCustom: true,
  };

  const nextCustomizations = {
    ...(presentation.portCustomizations ?? {}),
    [newPortId]: {
      customLabel: cleanLabel,
      order: newPort.order,
      color: newPort.color,
    },
  };

  return {
    ...presentation,
    portCustomizations: nextCustomizations,
    groups: presentation.groups.map((g) => {
      if (g.id !== groupId) return g;
      const nextPorts = g.ports.map((p) =>
        p.id === portId ? { ...p, internalNodeIds: remainingNodeIds } : p
      );
      nextPorts.push(newPort);
      return {
        ...g,
        ports: sortBlueprintPorts(nextPorts),
      };
    }),
  };
}

export function mergeGroupPorts(
  presentation: GraphPresentation,
  groupId: string,
  targetPortId: string,
  sourcePortId: string
): GraphPresentation {
  if (targetPortId === sourcePortId) return presentation;
  const group = presentation.groups.find((g) => g.id === groupId);
  if (!group) return presentation;

  const targetPort = group.ports.find((p) => p.id === targetPortId);
  const sourcePort = group.ports.find((p) => p.id === sourcePortId);
  if (
    !targetPort ||
    !sourcePort ||
    targetPort.direction !== sourcePort.direction ||
    targetPort.channelKind !== sourcePort.channelKind
  ) {
    return presentation;
  }

  const mergedNodes = Array.from(
    new Set([...targetPort.internalNodeIds, ...sourcePort.internalNodeIds])
  );
  const mergedEdges =
    targetPort.internalEdgeIds || sourcePort.internalEdgeIds
      ? Array.from(
          new Set([...(targetPort.internalEdgeIds ?? []), ...(sourcePort.internalEdgeIds ?? [])])
        )
      : undefined;

  return {
    ...presentation,
    groups: presentation.groups.map((g) => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        ports: sortBlueprintPorts(
          g.ports
            .filter((p) => p.id !== sourcePortId)
            .map((p) =>
              p.id === targetPortId
                ? { ...p, internalNodeIds: mergedNodes, internalEdgeIds: mergedEdges }
                : p
            )
        ),
      };
    }),
  };
}
