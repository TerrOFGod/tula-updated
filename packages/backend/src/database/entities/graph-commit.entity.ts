import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { Graph } from './graph.entity';

@Entity('graph_commits')
export class GraphCommitEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Graph, graph => graph.id, { onDelete: 'CASCADE' })
  graph: Graph;

  @Column({ length: 255 })
  message: string;

  @Column({ type: 'jsonb' })
  payload: any;

  @CreateDateColumn()
  createdAt: Date;
}
