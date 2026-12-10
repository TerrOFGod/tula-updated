import { Injectable, NotFoundException } from '@nestjs/common';
import { Graph } from '../../../database/entities/graph.entity';
import { GraphCommitEntity } from '../../../database/entities/graph-commit.entity';
import { GraphNodeDto, GraphEdgeDto } from '../api/dto/graphs.dto';
import { GraphRepository } from '../infrastructure/graph.repository';

@Injectable()
export class GraphsService {
  constructor(private readonly graphRepository: GraphRepository) {}

  async create(userId: string, title?: string, description?: string): Promise<Graph> {
    return this.graphRepository.create(userId, title, description);
  }

  async findAllForUser(userId: string): Promise<Graph[]> {
    return this.graphRepository.findAllForUser(userId);
  }

  async findOne(id: string, userId: string): Promise<Graph> {
    const graph = await this.graphRepository.findOne(id, userId);
    if (!graph) throw new NotFoundException('Graph not found');
    return graph;
  }

  async updateMeta(id: string, userId: string, dto: { title?: string; description?: string; icon?: string }): Promise<Graph> {
    const graph = await this.graphRepository.findOneMeta(id, userId);
    if (!graph) throw new NotFoundException('Graph not found');
    if (dto.title !== undefined) graph.title = dto.title;
    if (dto.description !== undefined) graph.description = dto.description;
    if (dto.icon !== undefined) graph.icon = dto.icon;

    return this.graphRepository.saveGraph(graph);
  }

  async update(
    id: string,
    userId: string,
    nodesData: GraphNodeDto[],
    edgesData: GraphEdgeDto[],
    parametersData?: any[],
    abstractionsData?: any[],
    presentationData?: any,
    subgraphTemplatesData?: any[],
  ): Promise<Graph> {
    const exists = await this.graphRepository.existsForUser(id, userId);
    if (!exists) throw new NotFoundException('Graph not found');

    await this.graphRepository.updateGraphElements(
      id,
      nodesData,
      edgesData,
      parametersData,
      abstractionsData,
      presentationData,
      subgraphTemplatesData,
    );

    return this.findOne(id, userId);
  }

  async remove(id: string, userId: string): Promise<void> {
    const deleted = await this.graphRepository.deleteForUser(id, userId);
    if (!deleted) throw new NotFoundException('Graph not found');
  }

  async commitVersion(
    graphId: string,
    userId: string,
    message: string,
    nodesData: GraphNodeDto[],
    edgesData: GraphEdgeDto[],
    parametersData?: any[],
    abstractionsData?: any[],
    presentationData?: any,
    subgraphTemplatesData?: any[],
  ): Promise<GraphCommitEntity> {
    const exists = await this.graphRepository.existsForUser(graphId, userId);
    if (!exists) throw new NotFoundException('Graph not found');

    return this.graphRepository.commitGraphVersion(
      graphId,
      message,
      nodesData,
      edgesData,
      parametersData,
      abstractionsData,
      presentationData,
      subgraphTemplatesData,
    );
  }

  async getHistory(graphId: string, userId: string): Promise<GraphCommitEntity[]> {
    const exists = await this.graphRepository.existsForUser(graphId, userId);
    if (!exists) throw new NotFoundException('Graph not found');
    return this.graphRepository.getHistory(graphId);
  }

  async revertToCommit(graphId: string, commitId: string, userId: string): Promise<Graph> {
    const exists = await this.graphRepository.existsForUser(graphId, userId);
    if (!exists) throw new NotFoundException('Graph not found');
    const commit = await this.graphRepository.findCommit(graphId, commitId);
    if (!commit) throw new NotFoundException('Commit not found');

    const { nodes, edges, parameters, abstractions, presentation, subgraphTemplates } = commit.payload;
    await this.graphRepository.updateGraphElements(
      graphId,
      nodes || [],
      edges || [],
      parameters,
      abstractions,
      presentation,
      subgraphTemplates,
    );
    return this.findOne(graphId, userId);
  }
}

