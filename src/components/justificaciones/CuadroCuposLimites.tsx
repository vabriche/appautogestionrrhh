"use client";

import React from "react";
import type { ReglaCupo } from "@/lib/limitesJustificaciones";
import type { CupoJustificacion } from "@/models";

interface CuadroCuposLimitesProps {
  reglaActiva?: ReglaCupo | null;
  // Lo que lleva usado el agente para el motivo y las fechas elegidas
  cupo?: CupoJustificacion | null;
  consultando?: boolean;
  docente?: boolean; // los docentes tienen otros límites
}

const fmt = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");

export const CuadroCuposLimites: React.FC<CuadroCuposLimitesProps> = ({ reglaActiva, cupo, consultando, docente }) => {
  const anio = cupo?.anio;
  const mes = cupo?.mes;
  return (
    <div className="p-4 bg-fce-cream/40 border border-fce-gold/50 rounded-xl space-y-2">
      <div className="flex items-center gap-2 text-fce-maroon font-semibold text-sm">
        <svg className="w-5 h-5 text-fce-maroon flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Límites y Cupos de Justificación</span>
      </div>
      <ul className="space-y-1.5 text-xs text-gray-700 pl-6 list-disc">
        <li className={reglaActiva?.tipo === "RAZONES_PARTICULARES" ? "font-bold text-fce-maroon" : ""}>
          <span className="font-semibold">Razones particulares con goce:</span> 6 días al año (máx. 2 por mes)
          {docente && " o 12 medias jornadas (máx. 4 por mes)"}
        </li>
        {docente && (
          <li className={reglaActiva?.tipo === "RAZONES_PARTICULARES_SIN_GOCE" ? "font-bold text-fce-maroon" : ""}>
            <span className="font-semibold">Razones particulares sin goce:</span> 6 días al año (máx. 2 por mes)
          </li>
        )}
        {!docente && (
          <li className={reglaActiva?.tipo === "EXCEPCIONALES" ? "font-bold text-fce-maroon" : ""}>
            <span className="font-semibold">Excepcionales (Art. 102):</span> 5 días al año (máx. 2 por mes)
          </li>
        )}
        <li className={reglaActiva?.tipo === "ESTUDIO" ? "font-bold text-fce-maroon" : ""}>
          <span className="font-semibold">Estudio:</span>{" "}
          {docente
            ? "28 días al año (máx. 5 por examen final, 3 por parcial; concursos docentes hasta 3 en el año)"
            : "28 anuales (máx. 5 por examen)"}
        </li>
      </ul>
      {reglaActiva && (consultando || anio) && (
        <p className="pl-6 text-xs text-gray-700">
          {consultando || !anio ? (
            "Consultando lo que ya pediste..."
          ) : (
            <>
              <span className="font-semibold">Ya pediste o tomaste:</span> {fmt(anio.usados)} de {anio.maximo} en{" "}
              {anio.anio} (te quedan {fmt(Math.max(0, anio.maximo - anio.usados))})
              {mes && (
                <>
                  {" · "}
                  {fmt(mes.usados)} de {mes.maximo} en {mes.nombre} (te quedan {fmt(Math.max(0, mes.maximo - mes.usados))})
                </>
              )}
            </>
          )}
        </p>
      )}
    </div>
  );
};
