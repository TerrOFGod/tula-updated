import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class NodeDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsObject()
  @IsNotEmpty()
  data: Record<string, any>;
}

export class EdgeDto {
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
