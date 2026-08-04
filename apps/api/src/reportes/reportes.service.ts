import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/session.types';
import { ClientesService } from '../clientes/clientes.service';
import { Reporte } from './entities/reporte.entity';
import { CreateReporteDto } from './dto/create-reporte.dto';
import { UpdateReporteDto } from './dto/update-reporte.dto';

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Reporte)
    private readonly reportesRepository: Repository<Reporte>,
    private readonly clientesService: ClientesService,
  ) {}

  async create(
    dto: CreateReporteDto,
    author: AuthenticatedUser,
  ): Promise<Reporte> {
    await this.clientesService.findOne(dto.clienteId);

    const reporte = this.reportesRepository.create({
      ...dto,
      creadoPorSub: author.sub,
      creadoPorNombre: author.name ?? author.username,
    });
    return this.reportesRepository.save(reporte);
  }

  findAll(clienteId?: string): Promise<Reporte[]> {
    return this.reportesRepository.find({
      where: clienteId ? { clienteId } : {},
      relations: { cliente: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Reporte> {
    const reporte = await this.reportesRepository.findOne({
      where: { id },
      relations: { cliente: true },
    });
    if (!reporte) {
      throw new NotFoundException('Reporte no encontrado');
    }
    return reporte;
  }

  async update(id: string, dto: UpdateReporteDto): Promise<Reporte> {
    const reporte = await this.findOne(id);

    if (dto.clienteId && dto.clienteId !== reporte.clienteId) {
      await this.clientesService.findOne(dto.clienteId);
    }

    Object.assign(reporte, dto);
    return this.reportesRepository.save(reporte);
  }

  async remove(id: string): Promise<void> {
    const reporte = await this.findOne(id);
    await this.reportesRepository.remove(reporte);
  }
}
