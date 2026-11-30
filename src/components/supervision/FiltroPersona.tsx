"use client";

import React from "react";

export interface PersonaOpcion {
  legajo: string;
  apellido: string;
}

/** Personas distintas de una lista de registros, ordenadas por apellido. */
export const personasDe = (
  registros: { legajo: string | number; apellido?: string | null }[],
): PersonaOpcion[] =>
  Array.from(new Map(registros.map((r) => [String(r.legajo), r.apellido || ""])).entries())
    .map(([legajo, apellido]) => ({ legajo, apellido }))
    .sort((a, b) => a.apellido.localeCompare(b.apellido, "es"));

interface FiltroPersonaProps {
  value: string; // legajo; "" = todas
  onChange: (legajo: string) => void;
  personas: PersonaOpcion[];
  className?: string;
}

/** Selector para filtrar por persona lo que ya muestra la tabla. No se muestra si no hay nadie. */
export const FiltroPersona: React.FC<FiltroPersonaProps> = ({ value, onChange, personas, className }) => {
  if (personas.length === 0) return null;
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filtrar por persona"
      className={
        className ??
        "border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-fce-gold outline-none"
      }
    >
      <option value="">Todas las personas ({personas.length})</option>
      {personas.map((p) => (
        <option key={p.legajo} value={p.legajo}>
          {p.apellido ? `${p.apellido} (${p.legajo})` : p.legajo}
        </option>
      ))}
    </select>
  );
};
