import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ClientesModule } from '../clientes/clientes.module';
import { PersonasModule } from '../personas/personas.module';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { Expediente } from './entities/expediente.entity';
import { Actuacion } from './entities/actuacion.entity';
import { ExpedientesService } from './expedientes.service';
import { ExpedientesController } from './expedientes.controller';
import { ActuacionesService } from './actuaciones.service';
import { ActuacionesController } from './actuaciones.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Expediente, Actuacion]),
    AuthModule,
    ClientesModule,
    PersonasModule,
    UsuariosModule,
  ],
  controllers: [ExpedientesController, ActuacionesController],
  providers: [ExpedientesService, ActuacionesService],
  exports: [ExpedientesService],
})
export class ExpedientesModule {}
