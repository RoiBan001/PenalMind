import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Reporte } from '../reportes/entities/reporte.entity';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [Cliente, Reporte],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});
