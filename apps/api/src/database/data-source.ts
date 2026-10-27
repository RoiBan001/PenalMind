import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Reporte } from '../reportes/entities/reporte.entity';
import { Persona } from '../personas/entities/persona.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { Expediente } from '../expedientes/entities/expediente.entity';
import { Actuacion } from '../expedientes/entities/actuacion.entity';
import { Documento } from '../documentos/entities/documento.entity';
import { DocumentoVersion } from '../documentos/entities/documento-version.entity';
import { Jurisprudencia } from '../jurisprudencia/entities/jurisprudencia.entity';
import { JurisprudenciaCambio } from '../jurisprudencia/entities/jurisprudencia-cambio.entity';
import { ChatMensaje } from '../jurisprudencia/entities/chat-mensaje.entity';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [
    Cliente,
    Reporte,
    Persona,
    Usuario,
    Expediente,
    Actuacion,
    Documento,
    DocumentoVersion,
    Jurisprudencia,
    JurisprudenciaCambio,
    ChatMensaje,
  ],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});
