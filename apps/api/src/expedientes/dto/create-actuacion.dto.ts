import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { TipoActuacion } from '../entities/actuacion.entity';

export class CreateActuacionDto {
  @IsDateString()
  fecha: string;

  @IsOptional()
  @IsEnum(TipoActuacion)
  tipo?: TipoActuacion;

  @IsString()
  descripcion: string;
}
