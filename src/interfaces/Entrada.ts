export interface Entrada {
  id: number;
  proveedorId: number;
  proveedorRazonSocial?: string;
  numeroDocumento: string;
  tipoDocumento: 'Factura' | 'Boleta' | 'Guia';
  fecha: string;
  observaciones: string;
  total: number;
  estado: 'Pendiente' | 'Completado' | 'Anulado';
  detalles: EntradaDetalle[];
  fechaCreacion?: string;
}

export interface EntradaDetalle {
  id?: number;
  entradaId?: number;
  materialId: number;
  materialNombre?: string;
  materialUnidad?: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface CreateEntradaDto {
  proveedorId: number;
  numeroDocumento: string;
  tipoDocumento: string;
  fecha: string;
  observaciones: string;
  detalles: CreateEntradaDetalleDto[];
}

export interface CreateEntradaDetalleDto {
  materialId: number;
  cantidad: number;
  precioUnitario: number;
}

export interface EntradasResponse {
  data: Entrada[];
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
}

export interface EntradaFilter {
  proveedorId?: number;
  fechaInicio?: string;
  fechaFin?: string;
  page?: number;
  pageSize?: number;
}
