import React from "react";
import type { SolicitudJustificacion } from "@/models";

/** Quién aceptó o rechazó la solicitud y cuándo (en un área puede haber más de un supervisor). */
export const ResueltoPor: React.FC<{ sol: SolicitudJustificacion }> = ({ sol }) => {
  if (!sol.resuelto_por) return null;
  const quien = sol.resuelto_apellido || `Legajo ${sol.resuelto_por}`;
  return (
    <span className="block text-[11px] font-normal text-gray-500 whitespace-normal mt-0.5">
      {sol.estado === "R" ? "Rechazó" : "Aceptó"}: {quien}
      {sol.resuelto_fecha ? ` · ${sol.resuelto_fecha}` : ""}
    </span>
  );
};
