import { VacacionesView } from "@/views/vacaciones/Vacaciones.view";
import { getAuthUserAction } from "@/controllers/auth.controller";
import { redirect } from "next/navigation";
import { esDocente } from "@/lib/roles";

export default async function VacacionesPage() {
  const user = await getAuthUserAction();

  if (!user) {
    redirect("/login");
  }

  // Los docentes no piden licencia anual por Autogestión (si entran por la URL, vuelven a Trámites)
  if (esDocente(user.condicion)) {
    redirect("/tramites");
  }

  return <VacacionesView />;
}
