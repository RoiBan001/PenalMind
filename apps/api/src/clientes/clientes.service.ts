import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/session.types';
import { Cliente } from './entities/cliente.entity';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';

@Injectable()
export class ClientesService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clientesRepository: Repository<Cliente>,
  ) {}

  async create(
    dto: CreateClienteDto,
    author: AuthenticatedUser,
  ): Promise<Cliente> {
    const existente = await this.clientesRepository.findOne({
      where: { numeroDocumento: dto.numeroDocumento },
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe un cliente con ese numero de documento',
      );
    }

    const cliente = this.clientesRepository.create({
      ...dto,
      creadoPorSub: author.sub,
      creadoPorNombre: author.name ?? author.username,
    });
    return this.clientesRepository.save(cliente);
  }

  findAll(): Promise<Cliente[]> {
    return this.clientesRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Cliente> {
    const cliente = await this.clientesRepository.findOne({ where: { id } });
    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }
    return cliente;
  }

  async update(id: string, dto: UpdateClienteDto): Promise<Cliente> {
    const cliente = await this.findOne(id);

    if (
      dto.numeroDocumento &&
      dto.numeroDocumento !== cliente.numeroDocumento
    ) {
      const existente = await this.clientesRepository.findOne({
        where: { numeroDocumento: dto.numeroDocumento },
      });
      if (existente) {
        throw new ConflictException(
          'Ya existe un cliente con ese numero de documento',
        );
      }
    }

    Object.assign(cliente, dto);
    return this.clientesRepository.save(cliente);
  }

  async remove(id: string): Promise<void> {
    const cliente = await this.findOne(id);
    await this.clientesRepository.remove(cliente);
  }
}
