"use server";

import { supervisionService } from "@/services/supervision.service";
import type { SupervisionRegistro } from "@/models";
import { getAuthUserAction } from "./auth.controller";
import { esEncargado, normalizarEncargadoArea } from "@/lib/roles";
import { justificacionesService } from "@/services/justificaciones.service";
import { getSupervisionSolicitudesAction } from "./justificaciones.controller";
import { getTramosJefeAction } from "./vacaciones.controller";

// Las áreas llegan con espacios (lista fija) o con guiones bajos (agentes.area): se comparan igual
const mismaArea = (a: string, b: string) => a.replace(/ /g, "_") === b.replace(/ /g, "_");

export async function getSupervisionRegistrosAction(
  area: string,
  fechaInicio: string,
  fechaFin: string
): Promise<SupervisionRegistro[]> {
  const user = await getAuthUserAction();
  if (!user || !esEncargado(user.encargadoArea)) {
    return [];
  }

  // S: forzamos su área. A: solo si el área está entre las asignadas. T: cualquiera.
  const rol = normalizarEncargadoArea(user.encargadoArea);
  const finalArea = rol === "S" ? user.area : area;
  if (rol === "A") {
    const { areas } = await justificacionesService.getMisAreas();
    if (!areas.some((a) => mismaArea(a.area, area))) return [];
  }

  if (!finalArea) return [];

  return supervisionService.getRegistrosArea(finalArea, fechaInicio, fechaFin);
}

/**
 * Pendientes del encargado al ingresar: justificaciones sin resolver (estado P) y pedidos de
 * licencia anual sin su visto bueno. No cuenta los pedidos propios.
 */
export async function getPendientesSupervisorAction(): Promise<{
  justificaciones: number;
  vacaciones: number;
}> {
  const vacio = { justificaciones: 0, vacaciones: 0 };
  const user = await getAuthUserAction();
  if (!user || !esEncargado(user.encargadoArea)) return vacio;

  const propio = String(user.legajo);
  const [solicitudes, tramos] = await Promise.all([
    getSupervisionSolicitudesAction("TODAS").catch(() => []),
    getTramosJefeAction("TODAS").catch(() => []),
  ]);

  return {
    justificaciones: solicitudes.filter((s) => s.estado === "P" && String(s.legajo) !== propio).length,
    vacaciones: tramos.filter(
      (t) => t.estado === "pedido" && !t.vb_jefe_fecha && String(t.legajo) !== propio,
    ).length,
  };
}
