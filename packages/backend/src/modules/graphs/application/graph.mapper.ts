import { Node, Edge } from '@xyflow/react';
import { GraphNodeDto } from '../api/dto/graph-node.dto';
import { GraphEdgeDto } from '../api/dto/graph-edge.dto';

export class GraphMapper {
  static toDomainNodes(dtos: GraphNodeDto[]): Node[] {
    return dtos.map(dto => ({
      id: dto.id,
      type: dto.type || 'default',
      position: dto.position || { x: 0, y: 0 },
      data: dto.data || {},
    }));
  }

  static toDomainEdges(dtos: GraphEdgeDto[]): Edge[] {
    return dtos.map(dto => ({
      id: dto.id,
      source: dto.source,
      target: dto.target,
      data: dto.data,
    }));
  }
}
