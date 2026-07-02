import { IsArray, ValidateNested, IsOptional, IsInt, Min, IsString, IsNotEmpty, IsNumber, IsIn, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { GraphNodeDto } from '../../../graphs/api/dto/graph-node.dto';
import { GraphEdgeDto } from '../../../graphs/api/dto/graph-edge.dto';

export class TargetConfigDto {
  @IsString()
  @IsNotEmpty()
  nodeId: string;

  @IsNumber()
  targetValue: number;

  @IsInt()
  @Min(0)
  step: number;

  @IsNumber()
  @Min(0)
  weight: number;
}

export class ParameterConfigDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsIn(['edge', 'sourceRate'])
  type: 'edge' | 'sourceRate';

  @IsNumber()
  min: number;

  @IsNumber()
  max: number;
}

export class BalanceRequestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParameterConfigDto)
  @ArrayMinSize(1)
  parameters: ParameterConfigDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TargetConfigDto)
  @ArrayMinSize(1)
  targets: TargetConfigDto[];

  @IsOptional()
  @IsInt()
  @Min(1)
  steps?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  generations?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  popSize?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  offspringSize?: number;
}
