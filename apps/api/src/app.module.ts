import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { ClientesModule } from './clientes/clientes.module';
import { PersonasModule } from './personas/personas.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { ExpedientesModule } from './expedientes/expedientes.module';
import { ReportesModule } from './reportes/reportes.module';
import { DocumentosModule } from './documentos/documentos.module';
import { JurisprudenciaModule } from './jurisprudencia/jurisprudencia.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    AuthModule,
    ClientesModule,
    PersonasModule,
    UsuariosModule,
    ExpedientesModule,
    ReportesModule,
    DocumentosModule,
    JurisprudenciaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
