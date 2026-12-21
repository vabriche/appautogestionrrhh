export interface ReglaCupo {
  tipo: "RAZONES_PARTICULARES" | "RAZONES_PARTICULARES_SIN_GOCE" | "EXCEPCIONALES" | "ESTUDIO";
  nombre: string;
  maxAnual: number;
  maxMensual: number | null;
  maxPorSolicitud: number | null;
  descripcion: string;
  // Docentes, razones particulares con goce: se puede pedir media jornada (cuenta 0,5 día)
  permiteMediaJornada?: boolean;
  // Estudio (docentes): hay que indicar el tipo de examen, que fija el tope por pedido
  requiereTipoExamen?: boolean;
}

// Estudio docente: F examen final, P examen parcial, C concurso docente (3 días en el año)
export type TipoExamen = "F" | "P" | "C";
export const TIPOS_EXAMEN: Record<TipoExamen, { nombre: string; maxPorSolicitud: number }> = {
  F: { nombre: "Examen final", maxPorSolicitud: 5 },
  P: { nombre: "Examen parcial", maxPorSolicitud: 3 },
  C: { nombre: "Concurso docente", maxPorSolicitud: 3 },
};

export const REGLAS_CUPO: Record<string, ReglaCupo> = {
  RAZONES_PARTICULARES: {
    tipo: "RAZONES_PARTICULARES",
    nombre: "Razones Particulares con goce",
    maxAnual: 6,
    maxMensual: 2,
    maxPorSolicitud: 2,
    descripcion: "6 días al año (máx. 2 por mes)",
  },
  EXCEPCIONALES: {
    tipo: "EXCEPCIONALES",
    nombre: "Permisos Excepcionales (Art. 102)",
    maxAnual: 5,
    maxMensual: 2,
    maxPorSolicitud: 2,
    descripcion: "5 días al año (máx. 2 por mes)",
  },
  ESTUDIO: {
    tipo: "ESTUDIO",
    nombre: "Estudio",
    maxAnual: 28,
    maxMensual: null,
    maxPorSolicitud: 5,
    descripcion: "28 días al año (máx. 5 por examen)",
  },
};

// Docentes: límites propios (el backend controla lo mismo)
export const REGLAS_CUPO_DOCENTE: Record<string, ReglaCupo> = {
  RAZONES_PARTICULARES: {
    ...REGLAS_CUPO.RAZONES_PARTICULARES,
    permiteMediaJornada: true,
    descripcion: "6 días al año (máx. 2 por mes) o 12 medias jornadas (máx. 4 por mes)",
  },
  RAZONES_PARTICULARES_SIN_GOCE: {
    tipo: "RAZONES_PARTICULARES_SIN_GOCE",
    nombre: "Razones Particulares sin goce",
    maxAnual: 6,
    maxMensual: 2,
    maxPorSolicitud: 2,
    descripcion: "6 días al año (máx. 2 por mes)",
  },
  // Estatuto docente: hasta 5 días por examen final, 3 por parcial y 3 en el año para concursos
  ESTUDIO: {
    ...REGLAS_CUPO.ESTUDIO,
    maxPorSolicitud: 5,
    requiereTipoExamen: true,
    descripcion: "28 días al año (máx. 5 por examen final, 3 por parcial; concursos docentes hasta 3)",
  },
};

const normalizar = (texto: string): string =>
  String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

/**
 * Identifica si un motivo corresponde a una regla de cupos legales.
 */
export const obtenerReglaCupo = (
  motivoTexto?: string | null,
  codina?: number | string | null,
  docente = false,
): ReglaCupo | null => {
  const base = reglaCupoBase(motivoTexto, codina);
  if (!docente) return base;
  if (base) return REGLAS_CUPO_DOCENTE[base.tipo] ?? base;
  const norm = normalizar(motivoTexto ?? "");
  if (Number(codina) === 31 || (norm.includes("sin goce") && norm.includes("particular"))) {
    return REGLAS_CUPO_DOCENTE.RAZONES_PARTICULARES_SIN_GOCE;
  }
  return null;
};

const reglaCupoBase = (
  motivoTexto?: string | null,
  codina?: number | string | null
): ReglaCupo | null => {
  if (codina !== undefined && codina !== null && String(codina).trim() !== "") {
    const cod = Number(codina);
    if (cod === 4) return REGLAS_CUPO.RAZONES_PARTICULARES;
    if (cod === 32) return REGLAS_CUPO.EXCEPCIONALES;
    if (cod === 2) return REGLAS_CUPO.ESTUDIO;
    if (cod === 31) return null; // Razones particulares sin goce no tiene cupo de 6 días
  }

  if (!motivoTexto) return null;
  const norm = normalizar(motivoTexto);

  // Excluir explícitamente "sin goce"
  if (norm.includes("sin goce")) {
    return null;
  }

  // Excluir explícitamente "mesa examinadora" de la regla de Estudio
  if (norm.includes("mesa examinadora") || norm.includes("mesas examinadoras")) {
    return null;
  }

  // 1. Razones particulares con goce
  if (
    norm.includes("razones particulares") ||
    norm.includes("razon particular") ||
    norm.includes("motivos particulares")
  ) {
    return REGLAS_CUPO.RAZONES_PARTICULARES;
  }

  // 2. Excepcionales (102)
  if (
    norm.includes("excepcional") ||
    norm.includes("excepcionales") ||
    norm.includes("102")
  ) {
    return REGLAS_CUPO.EXCEPCIONALES;
  }

  // 3. Estudio / Rendir exámenes
  if (
    norm.includes("estudio") ||
    norm.includes("rendir examen") ||
    norm.includes("rendir examenes") ||
    norm.includes("examen")
  ) {
    return REGLAS_CUPO.ESTUDIO;
  }

  return null;
};
