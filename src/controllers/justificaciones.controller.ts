"use server";

import { justificacionesService } from "@/services/justificaciones.service";
import type {
  Motivo,
  SolicitudJustificacion,
  CrearSolicitudPayload,
  CupoJustificacion,
  ConflictosJustificacion,
  DocenteAviso,
} from "@/models";
import { getAuthUserAction } from "./auth.controller";
import { esEncargado, normalizarEncargadoArea } from "@/lib/roles";

export async function getMotivosAction(): Promise<Motivo[]> {
  const user = await getAuthUserAction();
  if (!user) return [];
  return justificacionesService.getMotivos();
}

export async function getFeriadosAction(): Promise<{ fecha: string; descripcion: string | null }[]> {
  const user = await getAuthUserAction();
  if (!user) return [];
  return justificacionesService.getFeriados();
}

/** Cupo del motivo para el pedido del usuario autenticado (el legajo sale de la sesión). */
export async function getCupoJustificacionAction(
  codina: string,
  fechaInicio: string,
  fechaFin: string,
  mediaJornada = false,
  estudioTipo?: string | null,
): Promise<CupoJustificacion | null> {
  const user = await getAuthUserAction();
  if (!user) return null;
  return justificacionesService.getCupo(String(user.legajo), codina, fechaInicio, fechaFin, mediaJornada, estudioTipo);
}

/** Choques de fechas del pedido del usuario autenticado (el legajo sale de la sesión). */
export async function getConflictosJustificacionAction(
  fechaInicio: string,
  fechaFin: string,
): Promise<ConflictosJustificacion | null> {
  const user = await getAuthUserAction();
  if (!user) return null;
  return justificacionesService.getConflictos(String(user.legajo), fechaInicio, fechaFin);
}

/** Docentes para avisar del pedido (sin el propio usuario). */
export async function buscarDocentesAction(q: string): Promise<DocenteAviso[]> {
  const user = await getAuthUserAction();
  if (!user) return [];
  const docentes = await justificacionesService.buscarDocentes(q);
  return docentes.filter((d) => d.legajo !== String(user.legajo));
}

export async function getMisSolicitudesAction(): Promise<SolicitudJustificacion[]> {
  const user = await getAuthUserAction();
  if (!user) return [];
  return justificacionesService.getMisSolicitudes(String(user.legajo));
}

export async function getSupervisionSolicitudesAction(area?: string): Promise<SolicitudJustificacion[]> {
  const user = await getAuthUserAction();
  if (!user || !esEncargado(user.encargadoArea)) return [];

  // S: siempre su área. T: el área pedida o TODAS. A: el área pedida o TODAS (= todas las suyas).
  // El backend vuelve a controlar con el token que el área esté a cargo del usuario.
  const rol = normalizarEncargadoArea(user.encargadoArea);
  const queryArea = rol === "S" ? user.area : area || (rol === "A" ? "TODAS" : user.area);
  return justificacionesService.getSolicitudesPorArea(String(queryArea));
}

/** Áreas para el selector: T todas las áreas con agentes, A sus áreas asignadas, S ninguna (tiene la suya). */
export async function getAreasAction(): Promise<string[]> {
  const user = await getAuthUserAction();
  if (!user) return [];
  const rol = normalizarEncargadoArea(user.encargadoArea);
  if (rol === "T") return justificacionesService.getAreas();
  if (rol === "A") return (await justificacionesService.getMisAreas()).areas.map((a) => a.area);
  return [];
}

export async function crearSolicitudAction(
  payload: CrearSolicitudPayload,
  formData?: FormData
): Promise<{ ok: boolean; error?: string }> {
  const user = await getAuthUserAction();
  if (!user) return { ok: false, error: "No autorizado" };

  // Forzamos el legajo del usuario autenticado
  payload.legajo = String(user.legajo);

  const res = await justificacionesService.crearSolicitud(payload);
  
  if (res.ok && res.id && formData) {
    const file = formData.get("documento");
    if (file && file instanceof File && file.size > 0) {
      // Subir archivo
      const uploadFormData = new FormData();
      uploadFormData.append("documento", file);
      const uploadRes = await justificacionesService.subirDocumento(res.id, uploadFormData);
      if (!uploadRes) {
        return { ok: true, error: "Solicitud creada, pero falló la subida del documento." };
      }
    }
  }

  return res;
}

export async function actualizarSolicitudAction(
  id: number | string,
  payload: { estado?: string; observacion?: string; motivo_cancelacion?: string; motivo_rechazo?: string }
): Promise<{ ok: boolean; error?: string }> {
  const user = await getAuthUserAction();
  if (!user) return { ok: false, error: "No autorizado" };
  return justificacionesService.actualizarSolicitud(id, payload);
}

export async function subirDocumentoAction(
  id: number | string,
  formData: FormData
): Promise<boolean> {
  const user = await getAuthUserAction();
  if (!user) return false;
  return justificacionesService.subirDocumento(id, formData);
}
