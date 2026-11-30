"use server";

import { justificacionesService } from "@/services/justificaciones.service";

/** Respuesta del docente desde el enlace del correo. No usa sesión: el token del enlace autoriza. */
export async function responderAvisoAction(
  token: string,
  estado: "A" | "R",
  motivoRechazo?: string,
): Promise<{ ok: boolean; error?: string }> {
  if (estado === "R" && !motivoRechazo?.trim()) {
    return { ok: false, error: "Indicá el motivo del rechazo." };
  }
  return justificacionesService.responderAviso(token, estado, motivoRechazo?.trim());
}
