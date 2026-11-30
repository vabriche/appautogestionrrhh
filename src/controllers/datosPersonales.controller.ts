"use server";

import { datosPersonalesService } from "@/services/datosPersonales.service";
import type { DatosPersonales } from "@/models";
import { getAuthUserAction } from "./auth.controller";

export async function getMisDatosPersonalesAction(): Promise<{
  data: DatosPersonales | null;
  error?: string;
}> {
  const user = await getAuthUserAction();
  if (!user) return { data: null, error: "No autorizado" };
  return datosPersonalesService.getMisDatos();
}
