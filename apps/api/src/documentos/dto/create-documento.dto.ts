import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateDocumentoDto {
  @IsString()
  @MaxLength(200)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  categoria?: string;
}
