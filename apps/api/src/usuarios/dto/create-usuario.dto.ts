import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUsuarioDto {
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  username: string;

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  tempPassword: string;
}
