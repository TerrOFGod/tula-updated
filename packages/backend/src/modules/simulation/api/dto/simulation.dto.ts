import { IsArray, ValidateNested, IsOptional, IsInt, Min, IsString, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { GraphNodeDto } from '../../../graphs/api/dto/graph-node.dto';
import { GraphEdgeDto } from '../../../graphs/api/dto/graph-edge.dto';

export class SimulationStepDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @IsArray()
  @IsOptional()
  parameters?: any[];

  @IsArray()
  @IsOptional()
  pendingTasks?: any[];

  @IsOptional()
  rng?: any;

  @IsOptional()
  boundary?: any;

  @IsArray()
  @IsOptional()
  componentNodeIds?: string[];
}

export class SimulationRunDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @IsOptional()
  @IsInt()
  @Min(1)
  steps?: number;

  @IsArray()
  @IsOptional()
  parameters?: any[];

  @IsOptional()
  @IsString()
  scale?: 'micro' | 'logicalTick';

  @IsOptional()
  boundary?: any;

  @IsOptional()
  rng?: any;
}

export class ScenarioAnalysisDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @IsString()
  @IsNotEmpty()
  scenarioScript: string;

  @IsArray()
  @IsOptional()
  parameters?: any[];
}

export class SimTraceRequestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @IsInt()
  @Min(1)
  kSteps: number;

  @IsInt()
  @Min(1)
  nIterations: number;

  @IsArray()
  @IsOptional()
  parameters?: any[];
}

export class SimulationBatchSessionsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @IsInt()
  @Min(1)
  ticks: number;

  @IsInt()
  @Min(1)
  sessions: number;

  @IsOptional()
  @IsInt()
  baseSeed?: number;

  @IsOptional()
  useSeed?: boolean;

  @IsArray()
  @IsOptional()
  parameters?: any[];

  @IsOptional()
  boundary?: any;

  @IsOptional()
  includeTimeline?: boolean;
}
