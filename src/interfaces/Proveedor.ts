export interface Proveedor {
  id: number;
  ruc: string;
  razonSocial: string;
  nombreComercial: string;
  contacto: string;
  telefono: string;
  email: string;
  direccion: string;
  banco: string;
  numeroCuenta: string;
}

export interface CreateProveedorDto {
  ruc: string;
  razonSocial: string;
  nombreComercial: string;
  contacto: string;
  telefono: string;
  email: string;
  direccion: string;
  banco: string;
  numeroCuenta: string;
}

export interface UpdateProveedorDto {
  id: number;
  ruc: string;
  razonSocial: string;
  nombreComercial: string;
  contacto: string;
  telefono: string;
  email: string;
  direccion: string;
  banco: string;
  numeroCuenta: string;
}

export interface ProveedoresResponse {
  data: Proveedor[];
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
}
