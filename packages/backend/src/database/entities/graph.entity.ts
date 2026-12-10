import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, Index } from 'typeorm';
import { User } from './user.entity';
import { SimNodeEntity } from './sim-node.entity';
import { SimEdgeEntity } from './sim-edge.entity';

@Entity('graphs')
@Index(['user', 'updatedAt'])
export class Graph {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ default: 'Untitled Graph' })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  icon: string;

  @ManyToOne(() => User, user => user.graphs, { onDelete: 'CASCADE', nullable: true })
  user: User;

  @OneToMany(() => SimNodeEntity, node => node.graph, { cascade: true })
  nodes: SimNodeEntity[];

  @OneToMany(() => SimEdgeEntity, edge => edge.graph, { cascade: true })
  edges: SimEdgeEntity[];

  @Column({ type: 'json', nullable: true })
  parameters: any[];

  @Column({ type: 'json', nullable: true })
  abstractions: any[];

  @Column({ type: 'json', nullable: true })
  presentation: any;

  @Column({ type: 'json', nullable: true })
  subgraphTemplates: any[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
