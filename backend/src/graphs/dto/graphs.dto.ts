import { IsString, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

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

export class UpdateGraphDto {
  @ApiProperty()
  @IsArray()
  nodes: any[];

  @ApiProperty()
  @IsArray()
  edges: any[];
}
