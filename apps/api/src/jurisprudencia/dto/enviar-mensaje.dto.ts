import { IsString, MaxLength, MinLength } from 'class-validator';

export class EnviarMensajeDto {
  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  mensaje: string;
}
