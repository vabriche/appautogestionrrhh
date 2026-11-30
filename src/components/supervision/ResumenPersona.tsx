"use client";

import React from "react";
import type { SupervisionRegistro } from "@/models";
import { formatearHorasMinutos, horasADecimal } from "@/lib/horas";

interface ResumenPersonaProps {
  registros: SupervisionRegistro[]; // ya filtrados por la persona elegida
}

/** Días registrados, horas totales y promedio diario de una persona en el período buscado. */
export const ResumenPersona: React.FC<ResumenPersonaProps> = ({ registros }) => {
  // Puede haber más de un registro por día (entrada/salida varias veces): se suman por fecha
  const horasPorDia = new Map<string, number>();
  for (const r of registros) {
    horasPorDia.set(r.fecha, (horasPorDia.get(r.fecha) ?? 0) + horasADecimal(r.horasT));
  }
  const dias = horasPorDia.size;
  const total = Array.from(horasPorDia.values()).reduce((a, b) => a + b, 0);
  // El promedio es sobre los días con horas computadas: un día sin salida registrada (FR) no suma horas
  const diasConHoras = Array.from(horasPorDia.values()).filter((h) => h > 0).length;
  const sinSalida = dias - diasConHoras;
  const promedio = diasConHoras > 0 ? total / diasConHoras : 0;

  const nombre = registros[0]?.apellido || `Legajo ${registros[0]?.legajo ?? ""}`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <p className="text-sm font-semibold text-gray-900 mb-3">
        Resumen de {nombre}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-lg bg-fce-cream-light border border-fce-gold/30">
          <p className="text-[11px] font-semibold uppercase text-gray-500">Días registrados</p>
          <p className="text-xl font-bold text-fce-maroon">{dias}</p>
        </div>
        <div className="p-3 rounded-lg bg-fce-cream-light border border-fce-gold/30">
          <p className="text-[11px] font-semibold uppercase text-gray-500">Horas totales</p>
          <p className="text-xl font-bold text-fce-maroon">{formatearHorasMinutos(total)}</p>
        </div>
        <div className="p-3 rounded-lg bg-fce-cream-light border border-fce-gold/30">
          <p className="text-[11px] font-semibold uppercase text-gray-500">Promedio por día</p>
          <p className="text-xl font-bold text-fce-maroon">{formatearHorasMinutos(promedio)}</p>
        </div>
      </div>
      {sinSalida > 0 && (
        <p className="text-xs text-amber-700 mt-2">
          {sinSalida === 1
            ? "1 día sin salida registrada: no suma horas ni cuenta para el promedio."
            : `${sinSalida} días sin salida registrada: no suman horas ni cuentan para el promedio.`}
        </p>
      )}
    </div>
  );
};
