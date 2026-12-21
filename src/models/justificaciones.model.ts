import { z } from "zod";

export const MotivoSchema = z.object({
  codina: z.number().or(z.string().transform(Number)),
  Motivo: z.string(),
});
export type Motivo = z.infer<typeof MotivoSchema>;

export const SolicitudJustificacionSchema = z.object({
  id: z.number().or(z.string().transform(Number)),
  legajo: z.coerce.string(),
  apellido: z.string().nullable().optional(),
  fecha: z.string(),
  tipo: z.string(),
  codina: z.number().or(z.string().transform(Number)),
  motivoDesc: z.string().nullable().optional(),
  comunico: z.string(),
  observacion: z.string().nullable().optional(),
  estado: z.string(),
  documento: z.string().nullable().optional(),
  fecha_inicio: z.string().nullable().optional(),
  fecha_fin: z.string().nullable().optional(),
  cantidad_dias: z.number().nullable().optional(),
  cargo_id: z.number().nullable().optional(),
  motivo_cancelacion: z.string().nullable().optional(),
  motivo_rechazo: z.string().nullable().optional(),
  // Pedido de un docente: docente al que se le avisa por correo
  legajo_aviso: z.string().or(z.number()).transform(String).nullable().optional(),
  aviso_apellido: z.string().nullable().optional(),
  media_jornada: z.union([z.number(), z.boolean()]).transform(Boolean).nullable().optional(),
  estudio_tipo: z.string().nullable().optional(),
  // Quién aceptó o rechazó (supervisor o docente avisado) y cuándo ("dd/mm/aaaa hh:mm")
  resuelto_por: z.string().or(z.number()).transform(String).nullable().optional(),
  resuelto_apellido: z.string().nullable().optional(),
  resuelto_fecha: z.string().nullable().optional(),
});
export type SolicitudJustificacion = z.infer<typeof SolicitudJustificacionSchema>;

export interface CrearSolicitudPayload {
  legajo: string;
  codina: string | number;
  cargo_id?: number | null;
  tipo: "I" | "L";
  comunico: "S" | "N";
  observacion?: string | null;
  fecha_inicio: string;
  fecha_fin: string;
  cantidad_dias?: number | null;
  legajo_aviso?: string | null; // obligatorio si el que pide es docente
  media_jornada?: boolean; // docentes, razones particulares con goce, un solo día
  estudio_tipo?: "F" | "P" | "C" | null; // docentes, Estudio: final, parcial o concurso
}

/** Pedido que ve el docente desde el enlace del correo (GET /solicitudes/aviso/:token). */
export interface AvisoDocente {
  id: number;
  legajo: number | string;
  apellido: string | null;
  codina: number | string;
  motivoDesc: string | null;
  comunico: "S" | "N";
  observacion: string | null;
  estado: string;
  documento: boolean;
  cantidad_dias: number | null;
  media_jornada?: number | boolean | null;
  estudio_tipo?: string | null;
  motivo_rechazo: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  legajo_aviso: number | string | null;
  docente_apellido: string | null;
}

/** Docente que se puede elegir para avisarle del pedido (GET /solicitudes/docentes). */
export interface DocenteAviso {
  legajo: string;
  apellido: string;
  tiene_email: boolean;
}

/** Cupo del motivo para el pedido (GET /solicitudes/cupo). `regla: null` = el motivo no tiene cupo. */
/** Choques de fechas de un pedido. error bloquea; advertencia solo avisa. */
export interface ConflictosJustificacion {
  error: string | null;
  advertencia: string | null;
}

export interface CupoJustificacion {
  regla: {
    tipo: string;
    nombre: string;
    maxAnual: number;
    maxMensual: number | null;
    maxPorSolicitud: number | null;
    permiteMediaJornada?: boolean;
    requiereTipoExamen?: boolean;
  } | null;
  dias?: number;
  anio?: { anio: number; usados: number; maximo: number };
  mes?: { mes: string; nombre: string; usados: number; maximo: number } | null;
  error?: string | null;
}
