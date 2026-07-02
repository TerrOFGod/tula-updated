import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class GraphEdgeDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  source: string;

  @IsString()
  @IsNotEmpty()
  target: string;

  @IsObject()
  @IsOptional()
  data?: Record<string, any>;
}
