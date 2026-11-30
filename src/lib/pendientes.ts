// Aviso entre pantallas: el encargado resolvió un pedido y el contador del Header debe actualizarse.
export const EVENTO_PENDIENTES = "pendientes-supervisor-cambio";

export function avisarCambioPendientes(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENTO_PENDIENTES));
}
