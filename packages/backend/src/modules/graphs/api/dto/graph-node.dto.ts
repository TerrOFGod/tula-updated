import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class GraphNodeDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsOptional()
  @IsObject()
  position?: { x: number; y: number };

  @IsObject()
  @IsOptional()
  data?: Record<string, any>;
}
