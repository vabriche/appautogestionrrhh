import React from "react";
import {
  MdBadge,
  MdCake,
  MdHome,
  MdPhone,
  MdSmartphone,
  MdEmail,
  MdAlternateEmail,
  MdContactPhone,
  MdPerson,
} from "react-icons/md";
import type { DatosPersonales } from "@/models";
import { FeedbackAlert } from "@/components/ui";

interface DatosPersonalesViewProps {
  datos: DatosPersonales | null;
  error?: string;
}

const SIN_DATO = "No informado";

const texto = (valor: unknown): string => {
  const limpio = String(valor ?? "").trim();
  return limpio || SIN_DATO;
};

// CUIL guardado como 11 dígitos -> XX-XXXXXXXX-X
const formatearCuil = (cuil: string | null): string => {
  const digitos = String(cuil ?? "").replace(/\D/g, "");
  if (digitos.length !== 11) return texto(cuil);
  return `${digitos.slice(0, 2)}-${digitos.slice(2, 10)}-${digitos.slice(10)}`;
};

const formatearFecha = (fecha: string | null): string => texto(fecha).replace(/-/g, "/");

const formatearDomicilio = (d: DatosPersonales): string => {
  const partes = [d.domicilio, d.localidad, d.cp ? `CP ${d.cp}` : null]
    .map((p) => String(p ?? "").trim())
    .filter(Boolean);
  return partes.length ? partes.join(", ") : SIN_DATO;
};

interface CampoProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const Campo: React.FC<CampoProps> = ({ icon, label, value }) => {
  const vacio = value === SIN_DATO;
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 bg-fce-cream-light/40">
      <span className="mt-0.5 text-fce-maroon/80 shrink-0">{icon}</span>
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
        <dd className={`text-sm break-words ${vacio ? "text-gray-400 italic" : "text-fce-text-dark font-medium"}`}>
          {value}
        </dd>
      </div>
    </div>
  );
};

export const DatosPersonalesView: React.FC<DatosPersonalesViewProps> = ({ datos, error }) => {
  return (
    <div className="bg-fce-cream-light min-h-[calc(100dvh-4rem)] p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-fce-maroon text-white px-6 py-4 flex items-center gap-3">
          <MdPerson size={22} />
          <div>
            <h1 className="text-base font-semibold">Mis Datos Personales</h1>
            {datos && (
              <p className="text-xs text-white/80">
                {texto(datos.apellido)} · Legajo {datos.legajo}
              </p>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {!datos && <FeedbackAlert type="error" message={error ?? "No se pudieron obtener los datos personales"} />}

          {datos && (
            <>
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-fce-maroon mb-3">Identificación</h2>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Campo icon={<MdBadge size={18} />} label="DNI" value={texto(datos.nrodocumento)} />
                  <Campo icon={<MdBadge size={18} />} label="CUIL" value={formatearCuil(datos.nrocuil)} />
                  <Campo icon={<MdCake size={18} />} label="Fecha de nacimiento" value={formatearFecha(datos.fechanac)} />
                </dl>
              </section>

              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-fce-maroon mb-3">Domicilio y contacto</h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <Campo icon={<MdHome size={18} />} label="Domicilio" value={formatearDomicilio(datos)} />
                  </div>
                  <Campo icon={<MdPhone size={18} />} label="Teléfono" value={texto(datos.telefonoFijo)} />
                  <Campo icon={<MdSmartphone size={18} />} label="Teléfono móvil" value={texto(datos.telefonoCelular)} />
                  <Campo icon={<MdEmail size={18} />} label="Email institucional" value={texto(datos.emailinstitucional)} />
                  <Campo icon={<MdAlternateEmail size={18} />} label="Email personal" value={texto(datos.emailpersonal)} />
                  <Campo icon={<MdContactPhone size={18} />} label="Teléfono de contacto" value={texto(datos.telefonocontacto)} />
                </dl>
              </section>

              <FeedbackAlert
                type="info"
                message="Si alguno de tus datos es incorrecto o está incompleto, comunicate con Dirección de Personal para actualizarlo."
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
