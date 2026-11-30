import React from "react";
import SupervisionJustificacionesView from "@/views/supervision/SupervisionJustificaciones.view";

export const metadata = {
  title: "Supervisión de Justificaciones",
};

// ?tab=licencia-anual abre directamente esa pestaña (lo usa el aviso de pendientes)
export default async function SupervisionJustificacionesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const { tab } = await searchParams;
  return (
    <SupervisionJustificacionesView
      pestaniaInicial={tab === "licencia-anual" ? "licencia-anual" : "justificaciones"}
    />
  );
}
