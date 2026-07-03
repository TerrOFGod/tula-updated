import { IsArray, ValidateNested, IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { GraphNodeDto } from '../../../graphs/api/dto/graph-node.dto';
import { GraphEdgeDto } from '../../../graphs/api/dto/graph-edge.dto';

export class VerificationRequestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @IsString()
  @IsOptional()
  formula?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  formulas?: string[];
}
