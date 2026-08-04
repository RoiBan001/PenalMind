import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { EstadoReporte, TipoReporte } from '../entities/reporte.entity';

export class CreateReporteDto {
  @IsUUID()
  clienteId: string;

  @IsString()
  @MaxLength(200)
  titulo: string;

  @IsOptional()
  @IsEnum(TipoReporte)
  tipo?: TipoReporte;

  @IsString()
  contenido: string;

  @IsOptional()
  @IsEnum(EstadoReporte)
  estado?: EstadoReporte;
}
