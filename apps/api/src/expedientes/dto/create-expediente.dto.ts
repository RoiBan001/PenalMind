import {
  IsArray,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { EstadoExpediente, EtapaProcesal } from '../entities/expediente.entity';

export class CreateExpedienteDto {
  @IsUUID()
  clienteId: string;

  @IsUUID()
  abogadoResponsableId: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  numeroRadicado?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  delito?: string;

  @IsOptional()
  @IsEnum(EtapaProcesal)
  etapaProcesal?: EtapaProcesal;

  @IsOptional()
  @IsEnum(EstadoExpediente)
  estado?: EstadoExpediente;

  @IsOptional()
  @IsDateString()
  fechaApertura?: string;

  @IsOptional()
  @IsString()
  resumen?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  compartidosIds?: string[];
}
