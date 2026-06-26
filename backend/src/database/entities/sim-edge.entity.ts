import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Graph } from './graph.entity';

@Entity('sim_edges')
export class SimEdgeEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  edgeId: string; // The ID from React Flow / Frontend

  @Column()
  sourceNodeId: string;

  @Column()
  targetNodeId: string;

  @Column({ type: 'jsonb', default: {} })
  data: Record<string, unknown>;

  @ManyToOne(() => Graph, graph => graph.edges, { onDelete: 'CASCADE' })
  graph: Graph;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
