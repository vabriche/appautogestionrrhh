// encargado_area: "S" = encargado de su área, "T" = titular (todas las áreas),
// "A" = encargado de las áreas asignadas a su legajo (agentes_areas_trabajo_rrhh), "N" = agente sin cargo.
export function normalizarEncargadoArea(valor: unknown): string {
  return String(valor ?? "N").trim().toUpperCase() || "N";
}

export function esEncargado(encargadoArea: unknown): boolean {
  const valor = normalizarEncargadoArea(encargadoArea);
  return valor === "S" || valor === "T" || valor === "A";
}

/** Encargado que elige entre varias áreas: T (todas) o A (sus asignadas). S tiene una sola. */
export function eligeArea(encargadoArea: unknown): boolean {
  const valor = normalizarEncargadoArea(encargadoArea);
  return valor === "T" || valor === "A";
}

export function rutaInicio(encargadoArea: unknown): string {
  return esEncargado(encargadoArea) ? "/supervision/personal" : "/asistencia";
}

// agentes.condicion: 1 = docente, 2 = no docente. Los docentes no piden licencia anual por Autogestión.
export const CONDICION_DOCENTE = 1;

export function esDocente(condicion: unknown): boolean {
  return Number(condicion) === CONDICION_DOCENTE;
}
