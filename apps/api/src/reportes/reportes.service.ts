import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/session.types';
import { ExpedientesService } from '../expedientes/expedientes.service';
import { Reporte } from './entities/reporte.entity';
import { CreateReporteDto } from './dto/create-reporte.dto';
import { UpdateReporteDto } from './dto/update-reporte.dto';

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Reporte)
    private readonly reportesRepository: Repository<Reporte>,
    private readonly expedientesService: ExpedientesService,
  ) {}

  async create(
    dto: CreateReporteDto,
    author: AuthenticatedUser,
  ): Promise<Reporte> {
    await this.expedientesService.assertCanContribute(
      dto.expedienteId,
      author,
    );

    const reporte = this.reportesRepository.create({
      ...dto,
      creadoPorSub: author.sub,
      creadoPorNombre: author.name ?? author.username,
    });
    return this.reportesRepository.save(reporte);
  }

  async findAll(
    user: AuthenticatedUser,
    expedienteId?: string,
  ): Promise<Reporte[]> {
    if (expedienteId) {
      await this.expedientesService.assertCanView(expedienteId, user);
      return this.reportesRepository.find({
        where: { expedienteId },
        relations: { expediente: { cliente: true } },
        order: { createdAt: 'DESC' },
      });
    }

    const accesibles = await this.expedientesService.getAccessibleExpedienteIds(
      user,
    );
    if (accesibles !== 'all' && accesibles.length === 0) return [];

    return this.reportesRepository.find({
      where: accesibles === 'all' ? {} : { expedienteId: In(accesibles) },
      relations: { expediente: { cliente: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, user: AuthenticatedUser): Promise<Reporte> {
    const reporte = await this.reportesRepository.findOne({
      where: { id },
      relations: { expediente: { cliente: true } },
    });
    if (!reporte) {
      throw new NotFoundException('Reporte no encontrado');
    }
    await this.expedientesService.assertCanView(reporte.expedienteId, user);
    return reporte;
  }

  async update(
    id: string,
    dto: UpdateReporteDto,
    user: AuthenticatedUser,
  ): Promise<Reporte> {
    const reporte = await this.findOne(id, user);

    if (dto.expedienteId && dto.expedienteId !== reporte.expedienteId) {
      await this.expedientesService.assertCanContribute(
        dto.expedienteId,
        user,
      );
    } else {
      await this.expedientesService.assertCanContribute(
        reporte.expedienteId,
        user,
      );
    }

    Object.assign(reporte, dto);
    return this.reportesRepository.save(reporte);
  }

  async remove(id: string, user: AuthenticatedUser): Promise<void> {
    const reporte = await this.findOne(id, user);
    await this.reportesRepository.remove(reporte);
  }
}
