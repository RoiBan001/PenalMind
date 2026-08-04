export enum TipoDocumento {
  CC = 'CC',
  CE = 'CE',
  TI = 'TI',
  PPT = 'PPT',
  NIT = 'NIT',
}

export enum EstadoCliente {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
}

export interface Cliente {
  id: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  ciudad?: string;
  fechaNacimiento?: string;
  notas?: string;
  estado: EstadoCliente;
  creadoPorSub: string;
  creadoPorNombre?: string;
  createdAt: string;
  updatedAt: string;
}
