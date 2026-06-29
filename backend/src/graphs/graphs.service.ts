import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Graph } from '../database/entities/graph.entity';
import { SimNodeEntity } from '../database/entities/sim-node.entity';
import { SimEdgeEntity } from '../database/entities/sim-edge.entity';

@Injectable()
export class GraphsService {
  constructor(
    @InjectRepository(Graph) private readonly graphRepo: Repository<Graph>,
    @InjectRepository(SimNodeEntity) private readonly nodeRepo: Repository<SimNodeEntity>,
    @InjectRepository(SimEdgeEntity) private readonly edgeRepo: Repository<SimEdgeEntity>,
  ) {}

  async create(userId: string, title?: string, description?: string): Promise<Graph> {
    const graph = this.graphRepo.create({
      title: title || 'Untitled Graph',
      description,
      user: { id: userId },
    });
    return this.graphRepo.save(graph);
  }

  async findAllForUser(userId: string): Promise<Graph[]> {
    return this.graphRepo.find({
      where: { user: { id: userId } },
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Graph> {
    const graph = await this.graphRepo.findOne({
      where: { id, user: { id: userId } },
      relations: { nodes: true, edges: true },
    });
    if (!graph) throw new NotFoundException('Graph not found');
    return graph;
  }

  async updateMeta(id: string, userId: string, dto: { title?: string; description?: string; icon?: string }): Promise<Graph> {
    const graph = await this.findOne(id, userId);
    if (dto.title !== undefined) graph.title = dto.title;
    if (dto.description !== undefined) graph.description = dto.description;
    if (dto.icon !== undefined) graph.icon = dto.icon;
    
    // We only want to update the metadata fields, not rewrite nodes/edges,
    // so we update the fields directly on the entity and save.
    return this.graphRepo.save(graph);
  }

  async update(id: string, userId: string, nodesData: any[], edgesData: any[]): Promise<Graph> {
    const graph = await this.findOne(id, userId);
    
    // Clear old nodes and edges
    // A more efficient way is to diff, but for simplicity we replace all
    await this.nodeRepo.delete({ graph: { id } });
    await this.edgeRepo.delete({ graph: { id } });

    const newNodes = nodesData.map(n => this.nodeRepo.create({
      nodeId: n.id,
      type: n.type,
      data: n.data || {},
      graph: { id },
    }));

    const newEdges = edgesData.map(e => this.edgeRepo.create({
      edgeId: e.id,
      sourceNodeId: e.source,
      targetNodeId: e.target,
      data: e.data || {},
      graph: { id },
    }));

    await this.nodeRepo.save(newNodes);
    await this.edgeRepo.save(newEdges);

    // Update graph timestamp without cascading old relations
    await this.graphRepo.update(id, { updatedAt: new Date() });
    
    return this.findOne(id, userId);
  }

  async remove(id: string, userId: string): Promise<void> {
    const graph = await this.findOne(id, userId);
    await this.graphRepo.remove(graph);
  }
}
