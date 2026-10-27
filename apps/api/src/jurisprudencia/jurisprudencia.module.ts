import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ExpedientesModule } from '../expedientes/expedientes.module';
import { DocumentosModule } from '../documentos/documentos.module';
import { Jurisprudencia } from './entities/jurisprudencia.entity';
import { JurisprudenciaCambio } from './entities/jurisprudencia-cambio.entity';
import { ChatMensaje } from './entities/chat-mensaje.entity';
import { ClaudeService } from './claude.service';
import { JurisprudenciaService } from './jurisprudencia.service';
import { JurisprudenciaController } from './jurisprudencia.controller';
import { IngestaDatosGovService } from './ingesta-datosgov.service';
import { IngestaCasacionPenalService } from './ingesta-casacion-penal.service';
import { JurisprudenciaSchedulerService } from './jurisprudencia-scheduler.service';
import { AnalisisService } from './analisis.service';
import { AnalisisController } from './analisis.controller';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Jurisprudencia,
      JurisprudenciaCambio,
      ChatMensaje,
    ]),
    AuthModule,
    ExpedientesModule,
    DocumentosModule,
  ],
  controllers: [JurisprudenciaController, AnalisisController, ChatController],
  providers: [
    ClaudeService,
    JurisprudenciaService,
    IngestaDatosGovService,
    IngestaCasacionPenalService,
    JurisprudenciaSchedulerService,
    AnalisisService,
    ChatService,
  ],
})
export class JurisprudenciaModule {}
