import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { EstadoCliente, TipoDocumento } from '../entities/cliente.entity';

export class CreateClienteDto {
  @IsEnum(TipoDocumento)
  tipoDocumento: TipoDocumento;

  @IsString()
  @MaxLength(30)
  numeroDocumento: string;

  @IsString()
  @MaxLength(120)
  nombres: string;

  @IsString()
  @MaxLength(120)
  apellidos: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  telefono?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  direccion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  ciudad?: string;

  @IsOptional()
  @IsDateString()
  fechaNacimiento?: string;

  @IsOptional()
  @IsString()
  notas?: string;

  @IsOptional()
  @IsEnum(EstadoCliente)
  estado?: EstadoCliente;
}
