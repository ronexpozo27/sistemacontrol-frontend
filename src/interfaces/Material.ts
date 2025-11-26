/**
 * Interface que representa un Material en el sistema
 * Refleja el MaterialDto del backend .NET
 */
export interface Material {
  id: number;
  nombre: string;
  descripcion?: string;
  unidadMedida: string;
  precioUnitario: number;
  stock: number;
  stockMinimo?: number;
  proveedor?: string;
  fechaCreacion?: Date | string;
  fechaActualizacion?: Date | string;
}

/**
 * Interface para crear un nuevo Material (sin ID)
 */
export interface CreateMaterialDto {
  nombre: string;
  descripcion?: string;
  unidadMedida: string;
  precioUnitario: number;
  stock: number;
  stockMinimo?: number;
  proveedor?: string;
}

/**
 * Interface para actualizar un Material existente
 */
export interface UpdateMaterialDto {
  id: number;
  nombre?: string;
  descripcion?: string;
  unidadMedida?: string;
  precioUnitario?: number;
  stock?: number;
  stockMinimo?: number;
  proveedor?: string;
}
