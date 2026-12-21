import "server-only";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib/api";
import { API_URL, AUTH_COOKIE } from "@/lib/config";
import { cookies } from "next/headers";
import type {
  Motivo,
  SolicitudJustificacion,
  CrearSolicitudPayload,
  CupoJustificacion,
  ConflictosJustificacion,
  DocenteAviso,
  AvisoDocente,
} from "@/models";
import { z } from "zod";
import { MotivoSchema, SolicitudJustificacionSchema } from "@/models";

export const justificacionesService = {
  async getMotivos(): Promise<Motivo[]> {
    try {
      const rows = await api.get<unknown[]>("/cargos/motina");
      if (!rows || !Array.isArray(rows)) return [];
      const parsed = z.array(MotivoSchema).safeParse(rows);
      if (!parsed.success) {
        console.error("Error validando motivos:", parsed.error);
        return [];
      }
      return parsed.data;
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en getMotivos:", error);
      return [];
    }
  },

  // Feriados cargados (desde el año pasado), para contar días hábiles igual que el backend.
  // Si falla devuelve [] y el backend sigue validando al registrar.
  async getFeriados(): Promise<{ fecha: string; descripcion: string | null }[]> {
    try {
      const rows = await api.get<{ fecha: string; descripcion: string | null }[]>("/vacaciones/feriados");
      return Array.isArray(rows)
        ? rows.map((r) => ({ fecha: String(r.fecha).slice(0, 10), descripcion: r.descripcion ?? null }))
        : [];
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en getFeriados:", error);
      return [];
    }
  },

  async getMisSolicitudes(legajo: string): Promise<SolicitudJustificacion[]> {
    try {
      const rows = await api.get<unknown[]>(
        `/solicitudes/mis-solicitudes/${legajo}`
      );
      if (!rows || !Array.isArray(rows)) return [];
      const parsed = z.array(SolicitudJustificacionSchema).safeParse(rows);
      if (!parsed.success) {
        console.error("Error validando mis solicitudes:", parsed.error);
        return [];
      }
      return parsed.data;
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en getMisSolicitudes:", error);
      return [];
    }
  },

  async getSolicitudesPorArea(area: string): Promise<SolicitudJustificacion[]> {
    try {
      const rows = await api.get<unknown[]>(`/solicitudes/area/${encodeURIComponent(area)}`);
      if (!rows || !Array.isArray(rows)) return [];
      const parsed = z.array(SolicitudJustificacionSchema).safeParse(rows);
      if (!parsed.success) {
        console.error("Error validando solicitudes por área:", parsed.error);
        return [];
      }
      return parsed.data;
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en getSolicitudesPorArea:", error);
      return [];
    }
  },

  // Áreas que puede supervisar el usuario del token (S: la suya, T: todas, A: las asignadas)
  async getMisAreas(): Promise<{ rol: string; todas: boolean; areas: { area: string; nombre: string }[] }> {
    try {
      const res = await api.get<{ rol: string; todas: boolean; areas: { area: string; nombre: string }[] }>(
        "/solicitudes/mis-areas"
      );
      return { rol: res?.rol ?? "N", todas: !!res?.todas, areas: Array.isArray(res?.areas) ? res.areas : [] };
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en getMisAreas:", error);
      return { rol: "N", todas: false, areas: [] };
    }
  },

  async getAreas(): Promise<string[]> {
    try {
      const rows = await api.get<string[]>("/solicitudes/areas");
      return Array.isArray(rows) ? rows : [];
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en getAreas:", error);
      return [];
    }
  },

  // Cuánto lleva usado del cupo del motivo y si el pedido lo supera. null si no se pudo consultar
  // (el backend vuelve a controlar al registrar).
  async getCupo(
    legajo: string,
    codina: string,
    fechaInicio: string,
    fechaFin: string,
    mediaJornada = false,
    estudioTipo?: string | null,
  ): Promise<CupoJustificacion | null> {
    try {
      const qs = new URLSearchParams({ legajo, codina, fecha_inicio: fechaInicio, fecha_fin: fechaFin });
      if (mediaJornada) qs.set("media_jornada", "1");
      if (estudioTipo) qs.set("estudio_tipo", estudioTipo);
      return await api.get<CupoJustificacion>(`/solicitudes/cupo?${qs.toString()}`);
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en getCupo:", error);
      return null;
    }
  },

  // Choques de fechas del pedido: error (se superpone con otra justificación o con vacaciones) y
  // advertencia (ventana de licencia anual sin tramo principal). null si no se pudo consultar.
  async getConflictos(
    legajo: string,
    fechaInicio: string,
    fechaFin: string,
  ): Promise<ConflictosJustificacion | null> {
    try {
      const qs = new URLSearchParams({ legajo, fecha_inicio: fechaInicio, fecha_fin: fechaFin });
      return await api.get<ConflictosJustificacion>(`/solicitudes/conflictos?${qs.toString()}`);
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en getConflictos:", error);
      return null;
    }
  },

  // Docentes por apellido o legajo, para elegir a quién avisar del pedido de un docente
  async buscarDocentes(q: string): Promise<DocenteAviso[]> {
    try {
      const qs = new URLSearchParams({ q });
      const rows = await api.get<DocenteAviso[]>(`/solicitudes/docentes?${qs.toString()}`);
      return Array.isArray(rows) ? rows : [];
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en buscarDocentes:", error);
      return [];
    }
  },

  // Enlace del correo al docente: sin sesión (el token del enlace es la autorización)
  async getAviso(token: string): Promise<{ aviso?: AvisoDocente; error?: string }> {
    try {
      const aviso = await api.get<AvisoDocente>(`/solicitudes/aviso/${encodeURIComponent(token)}`, {
        skipAuth: true,
      });
      return { aviso };
    } catch (error) {
      unstable_rethrow(error);
      return { error: (error as Error)?.message || "No se pudo leer el pedido" };
    }
  },

  async responderAviso(
    token: string,
    estado: "A" | "R",
    motivoRechazo?: string,
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      await api.post(
        `/solicitudes/aviso/${encodeURIComponent(token)}`,
        { estado, motivo_rechazo: motivoRechazo },
        { skipAuth: true },
      );
      return { ok: true };
    } catch (error) {
      unstable_rethrow(error);
      return { ok: false, error: (error as Error)?.message || "No se pudo registrar la respuesta" };
    }
  },

  async crearSolicitud(payload: CrearSolicitudPayload): Promise<{
    ok: boolean;
    id?: number;
    error?: string;
  }> {
    try {
      const res = await api.post<{ message?: string; id?: number }>(
        "/solicitudes/justificacion",
        payload
      );
      if (res && res.id) {
        return { ok: true, id: res.id };
      }
      return { ok: false };
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en crearSolicitud:", error);
      return { ok: false, error: (error as Error)?.message || "Error al crear la solicitud" };
    }
  },

  async actualizarSolicitud(
    id: number | string,
    payload: { estado?: string; observacion?: string; motivo_cancelacion?: string; motivo_rechazo?: string }
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      await api.put(`/solicitudes/justificacion/${id}`, payload);
      return { ok: true };
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error en actualizarSolicitud:", error);
      return {
        ok: false,
        error: (error as Error)?.message || "Error al actualizar la solicitud",
      };
    }
  },

  async subirDocumento(id: number | string, formData: FormData): Promise<boolean> {
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get(AUTH_COOKIE)?.value;
      const res = await fetch(`${API_URL}/solicitudes/justificacion/${id}/documento`, {
        method: "POST",
        body: formData,
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      return res.ok;
    } catch (error) {
      unstable_rethrow(error);
      console.error("Error al subir documento:", error);
      return false;
    }
  },
};

