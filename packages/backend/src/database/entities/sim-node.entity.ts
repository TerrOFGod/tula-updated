import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { Graph } from './graph.entity';

@Entity('sim_nodes')
export class SimNodeEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nodeId: string; // The ID from React Flow / Frontend

  @Column()
  type: string; // e.g. 'pool', 'source', 'consumer'

  @Column({ type: 'jsonb', default: {} })
  data: Record<string, unknown>;

  @Index()
  @ManyToOne(() => Graph, graph => graph.nodes, { onDelete: 'CASCADE' })
  graph: Graph;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
