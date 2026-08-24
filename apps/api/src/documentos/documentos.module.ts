import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ExpedientesModule } from '../expedientes/expedientes.module';
import { Documento } from './entities/documento.entity';
import { DocumentoVersion } from './entities/documento-version.entity';
import { StorageService } from './storage.service';
import { OcrService } from './ocr.service';
import { DocumentosService } from './documentos.service';
import { DocumentosController } from './documentos.controller';
import { DocumentoController } from './documento.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Documento, DocumentoVersion]),
    AuthModule,
    ExpedientesModule,
  ],
  controllers: [DocumentosController, DocumentoController],
  providers: [DocumentosService, StorageService, OcrService],
  exports: [StorageService, OcrService, DocumentosService],
})
export class DocumentosModule {}
