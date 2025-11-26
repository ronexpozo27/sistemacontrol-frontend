/**
 * Interface que representa una Obra en el sistema
 * Refleja el ObraDto del backend .NET
 */
export interface Obra {
  id: number;
  nombre: string;
  descripcion?: string;
  ubicacion: string;
  cliente?: string;
  fechaInicio: Date | string;
  fechaFinEstimada?: Date | string;
  fechaFinReal?: Date | string;
  estado: string; // Ejemplo: "Planificada", "En Progreso", "Completada", "Suspendida"
  presupuesto?: number;
  costoActual?: number;
  responsable?: string;
  fechaCreacion?: Date | string;
  fechaActualizacion?: Date | string;
}

/**
 * Interface para crear una nueva Obra (sin ID)
 */
export interface CreateObraDto {
  nombre: string;
  descripcion?: string;
  ubicacion: string;
  cliente?: string;
  fechaInicio: Date | string;
  fechaFinEstimada?: Date | string;
  estado: string;
  presupuesto?: number;
  responsable?: string;
}

/**
 * Interface para actualizar una Obra existente
 */
export interface UpdateObraDto {
  id: number;
  nombre?: string;
  descripcion?: string;
  ubicacion?: string;
  cliente?: string;
  fechaInicio?: Date | string;
  fechaFinEstimada?: Date | string;
  fechaFinReal?: Date | string;
  estado?: string;
  presupuesto?: number;
  costoActual?: number;
  responsable?: string;
}
