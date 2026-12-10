import { IsString, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { GraphNodeDto } from './graph-node.dto';
import { GraphEdgeDto } from './graph-edge.dto';
export * from './graph-node.dto';
export * from './graph-edge.dto';

export class CreateGraphDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateGraphMetaDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  icon?: string;
}


export class UpdateGraphDto {
  @ApiProperty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @ApiProperty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  parameters?: any[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  abstractions?: any[];

  @ApiProperty({ required: false })
  @IsOptional()
  presentation?: any;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  subgraphTemplates?: any[];
}

export class CreateCommitDto {
  @ApiProperty()
  @IsString()
  message: string;

  @ApiProperty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @ApiProperty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  parameters?: any[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  abstractions?: any[];

  @ApiProperty({ required: false })
  @IsOptional()
  presentation?: any;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  subgraphTemplates?: any[];
}
