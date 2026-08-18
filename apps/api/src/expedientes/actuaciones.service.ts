import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/session.types';
import { ExpedientesService } from './expedientes.service';
import { Actuacion } from './entities/actuacion.entity';
import { CreateActuacionDto } from './dto/create-actuacion.dto';

@Injectable()
export class ActuacionesService {
  constructor(
    @InjectRepository(Actuacion)
    private readonly actuacionesRepository: Repository<Actuacion>,
    private readonly expedientesService: ExpedientesService,
  ) {}

  async findAll(
    expedienteId: string,
    user: AuthenticatedUser,
  ): Promise<Actuacion[]> {
    await this.expedientesService.assertCanView(expedienteId, user);
    return this.actuacionesRepository.find({
      where: { expedienteId },
      order: { fecha: 'DESC', createdAt: 'DESC' },
    });
  }

  async create(
    expedienteId: string,
    dto: CreateActuacionDto,
    author: AuthenticatedUser,
  ): Promise<Actuacion> {
    await this.expedientesService.assertCanContribute(expedienteId, author);
    const actuacion = this.actuacionesRepository.create({
      ...dto,
      expedienteId,
      creadoPorSub: author.sub,
      creadoPorNombre: author.name ?? author.username,
    });
    return this.actuacionesRepository.save(actuacion);
  }
}
