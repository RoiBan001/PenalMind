import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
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

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.getOrThrow<string>('DB_HOST'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.getOrThrow<string>('DB_USERNAME'),
        password: config.getOrThrow<string>('DB_PASSWORD'),
        database: config.getOrThrow<string>('DB_NAME'),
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
        synchronize: false,
        migrationsRun: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
