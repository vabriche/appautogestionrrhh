import type { Metadata } from "next";
import { justificacionesService } from "@/services/justificaciones.service";
import { AvisoDocenteView } from "@/views/aviso/AvisoDocente.view";

export const metadata: Metadata = {
  title: "Pedido de justificación",
  robots: { index: false, follow: false },
};

// Página pública del enlace que recibe por correo el docente elegido en un pedido docente.
// El token del enlace identifica la solicitud; no hace falta iniciar sesión.
export default async function AvisoPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { aviso, error } = await justificacionesService.getAviso(token);
  return <AvisoDocenteView token={token} aviso={aviso ?? null} error={error} />;
}
