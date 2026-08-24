import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ExpedientesModule } from '../expedientes/expedientes.module';
import { DocumentosModule } from '../documentos/documentos.module';
import { Jurisprudencia } from './entities/jurisprudencia.entity';
import { VoyageService } from './voyage.service';
import { GroqService } from './groq.service';
import { JurisprudenciaService } from './jurisprudencia.service';
import { JurisprudenciaController } from './jurisprudencia.controller';
import { IngestaDatosGovService } from './ingesta-datosgov.service';
import { AnalisisService } from './analisis.service';
import { AnalisisController } from './analisis.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Jurisprudencia]),
    AuthModule,
    ExpedientesModule,
    DocumentosModule,
  ],
  controllers: [JurisprudenciaController, AnalisisController],
  providers: [
    VoyageService,
    GroqService,
    JurisprudenciaService,
    IngestaDatosGovService,
    AnalisisService,
  ],
})
export class JurisprudenciaModule {}
