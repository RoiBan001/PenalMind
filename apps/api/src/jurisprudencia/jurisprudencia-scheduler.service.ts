import { Injectable, Logger } from '@nestjs/common';
// import { Cron, CronExpression } from '@nestjs/schedule';
import { IngestaDatosGovService } from './ingesta-datosgov.service';
import { IngestaCasacionPenalService } from './ingesta-casacion-penal.service';

// Cupo por corrida para las tareas de mantenimiento (revisar cambios de
// vigencia + enriquecer sentencias de Corte Constitucional): evita gastar de
// golpe creditos de Claude cuando hay muchos registros pendientes. Lo que no
// alcanza en esta corrida se retoma en la siguiente (cada 30 min).
const CUPO_MANTENIMIENTO_POR_CORRIDA = 30;

@Injectable()
export class JurisprudenciaSchedulerService {
  private readonly logger = new Logger(JurisprudenciaSchedulerService.name);

  constructor(
    private readonly ingestaDatosGovService: IngestaDatosGovService,
    private readonly ingestaCasacionPenalService: IngestaCasacionPenalService,
  ) {}

  // @Cron(CronExpression.EVERY_30_MINUTES)
  async sincronizarJurisprudencia(): Promise<void> {
    this.logger.log('Iniciando sincronización periódica de jurisprudencia...');
    try {
      const nuevas = await this.ingestaDatosGovService.sincronizarTodo();
      this.logger.log(
        `Nuevas: ${nuevas.corteConstitucional} Corte Constitucional, ${nuevas.suinJuriscol} SUIN Juriscol.`,
      );
    } catch (error) {
      this.logger.error(`Falló la sincronización de datos.gov.co: ${error}`);
    }

    try {
      const casacionPenal =
        await this.ingestaCasacionPenalService.sincronizar();
      this.logger.log(`Nuevas: ${casacionPenal} de Casación Penal.`);
    } catch (error) {
      this.logger.error(`Falló la sincronización de Casación Penal: ${error}`);
    }

    try {
      const mantenimiento =
        await this.ingestaDatosGovService.revisarCambiosYEnriquecer(
          CUPO_MANTENIMIENTO_POR_CORRIDA,
        );
      this.logger.log(
        `Mantenimiento: ${mantenimiento.vigenciasActualizadas} cambios de vigencia, ${mantenimiento.sentenciasEnriquecidas} sentencias enriquecidas.`,
      );
    } catch (error) {
      this.logger.error(`Falló el mantenimiento de jurisprudencia: ${error}`);
    }
    this.logger.log('Sincronización periódica de jurisprudencia finalizada.');
  }
}
