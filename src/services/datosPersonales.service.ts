import "server-only";
import { unstable_rethrow } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { DatosPersonales } from "@/models";

export const datosPersonalesService = {
  async getMisDatos(): Promise<{ data: DatosPersonales | null; error?: string }> {
    try {
      const data = await api.get<DatosPersonales>("/biometrico/misdatos");
      return { data };
    } catch (error) {
      unstable_rethrow(error);
      if (error instanceof ApiError && error.status === 404) {
        return { data: null, error: "No se encontraron tus datos personales. Consultá con Dirección de Personal." };
      }
      console.error("Error en getMisDatos:", error);
      return { data: null, error: (error as Error)?.message || "No se pudieron obtener los datos personales" };
    }
  },
};
