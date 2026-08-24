import { PartialType } from '@nestjs/mapped-types';
import { CreateJurisprudenciaDto } from './create-jurisprudencia.dto';

export class UpdateJurisprudenciaDto extends PartialType(
  CreateJurisprudenciaDto,
) {}
