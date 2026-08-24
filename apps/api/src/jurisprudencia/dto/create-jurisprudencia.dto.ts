import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TipoJurisprudencia } from '../entities/jurisprudencia.entity';

export class CreateJurisprudenciaDto {
  @IsEnum(TipoJurisprudencia)
  tipo: TipoJurisprudencia;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  corporacion?: string;

  @IsString()
  @MaxLength(150)
  identificador: string;

  @IsOptional()
  @IsDateString()
  fecha?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  magistradoPonente?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  tema?: string;

  @IsOptional()
  @IsString()
  resumen?: string;

  @IsOptional()
  @IsString()
  textoCompleto?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  fuenteUrl?: string;
}
