import { Injectable, Logger } from '@nestjs/common';
import Tesseract from 'tesseract.js';
import pdfParse from 'pdf-parse';

@Injectable()
export class OcrService {
  private readonly logger = new Logger(OcrService.name);

  // Devuelve el texto extraido, o null si no aplica/no se pudo extraer nada
  // (por ejemplo un PDF escaneado sin capa de texto, que necesitaria OCR
  // pagina-por-pagina; eso queda pendiente para una siguiente iteracion).
  async extractText(buffer: Buffer, mimeType: string): Promise<string | null> {
    try {
      if (mimeType === 'application/pdf') {
        return await this.extractFromPdf(buffer);
      }
      if (mimeType.startsWith('image/')) {
        return await this.extractFromImage(buffer);
      }
      return null;
    } catch (error) {
      this.logger.error(`No se pudo extraer texto del documento: ${error}`);
      return null;
    }
  }

  // pdf-parse (envoltorio viejo de pdf.js) tiene un problema conocido de
  // estado interno corrupto entre llamadas sucesivas dentro del mismo
  // proceso: a veces tira "bad XRef entry", y a veces ni siquiera lanza
  // error, solo devuelve texto vacio para un PDF que un momento antes se
  // proceso bien. Reintentamos con una copia fresca del buffer varias veces
  // antes de rendirnos; no es una solucion de raiz (eso implicaria aislar
  // el parseo en un worker aparte), pero cubre la mayoria de los casos.
  private async extractFromPdf(buffer: Buffer): Promise<string | null> {
    let ultimoError: unknown;
    for (let intento = 0; intento < 3; intento++) {
      try {
        const result = await pdfParse(Buffer.from(buffer));
        const texto = result.text?.trim();
        if (texto) return texto;
      } catch (error) {
        ultimoError = error;
      }
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    if (ultimoError) throw ultimoError;
    return null;
  }

  private async extractFromImage(buffer: Buffer): Promise<string | null> {
    const {
      data: { text },
    } = await Tesseract.recognize(buffer, 'spa');
    const texto = text?.trim();
    return texto ? texto : null;
  }
}
