import { redirect } from "next/navigation";
import { getAuthUserAction } from "@/controllers/auth.controller";
import { getMisDatosPersonalesAction } from "@/controllers/datosPersonales.controller";
import { DatosPersonalesView } from "@/views/datosPersonales/DatosPersonales.view";

export default async function DatosPersonalesPage() {
  const user = await getAuthUserAction();
  if (!user) redirect("/login");

  const { data, error } = await getMisDatosPersonalesAction();
  return <DatosPersonalesView datos={data} error={error} />;
}
