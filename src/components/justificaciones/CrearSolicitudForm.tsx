"use client";

import React, { useState, useEffect } from "react";
import type { CupoJustificacion, DocenteAviso, Motivo } from "@/models";
import {
  getMotivosAction,
  crearSolicitudAction,
  getFeriadosAction,
  getCupoJustificacionAction,
} from "@/controllers/justificaciones.controller";
import { getAuthUserAction } from "@/controllers/auth.controller";
import { esDocente } from "@/lib/roles";
import { showToast } from "@/components/ui";
import { MOTIVOS_HABILITADOS } from "@/constants";
import { requiereDocumentoJustificativo } from "@/lib/motivosDoc";
import { obtenerReglaCupo } from "@/lib/limitesJustificaciones";
import { CuadroCuposLimites } from "./CuadroCuposLimites";
import { PeriodoFechasSelector } from "./PeriodoFechasSelector";
import { AdjuntarDocumentoField } from "./AdjuntarDocumentoField";
import { BuscadorDocenteAviso } from "./BuscadorDocenteAviso";

// Pedidos de docentes: se habilitan cuando esté terminado el aviso por correo (n8n + Gmail)
const PEDIDOS_DOCENTES_HABILITADOS = false;

interface CrearSolicitudFormProps {
  onSuccess: () => void;
}

const getHoyLocalISO = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// Feriados cargados: fecha aaaa-mm-dd → descripción
type Feriados = Map<string, string>;

// Días hábiles: lunes a viernes que no son feriado (el backend calcula lo mismo al registrar)
const isoLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const esHabil = (d: Date, feriados: Feriados) =>
  d.getDay() !== 0 && d.getDay() !== 6 && !feriados.has(isoLocal(d));

/** Primer día hábil en o después de `iso`. */
const proximoHabil = (iso: string, feriados: Feriados): string => {
  const d = new Date(iso + "T00:00:00");
  for (let i = 0; i < 31 && !esHabil(d, feriados); i++) d.setDate(d.getDate() + 1);
  return isoLocal(d);
};

const calcularDias = (inicio: string, fin: string, feriados: Feriados): number => {
  if (!inicio || !fin || fin < inicio) return 1;
  const d = new Date(inicio + "T00:00:00");
  const hasta = new Date(fin + "T00:00:00");
  let dias = 0;
  while (d <= hasta) {
    if (esHabil(d, feriados)) dias++;
    d.setDate(d.getDate() + 1);
  }
  return dias;
};

const vista = (iso: string) => iso.split("-").reverse().join("/");

// Las fechas Desde y Hasta no pueden ser sábado, domingo ni feriado. El período sí puede
// abarcarlos: viernes a lunes cuenta 2 días hábiles. (La fecha en que se hace el pedido no importa.)
const errorFecha = (campo: "Desde" | "Hasta", iso: string, feriados: Feriados): string | null => {
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00");
  if (d.getDay() === 0 || d.getDay() === 6) {
    return `La fecha ${campo} (${vista(iso)}) cae ${d.getDay() === 0 ? "domingo" : "sábado"}. Elegí un día hábil.`;
  }
  if (feriados.has(iso)) {
    const desc = feriados.get(iso);
    return `La fecha ${campo} (${vista(iso)}) es feriado${desc ? `: ${desc}` : ""}. Elegí un día hábil.`;
  }
  return null;
};

export const CrearSolicitudForm: React.FC<CrearSolicitudFormProps> = ({ onSuccess }) => {
  const [motivos, setMotivos] = useState<Motivo[]>([]);
  const [codina, setCodina] = useState<string>("");
  const [tipo, setTipo] = useState<"I" | "L">("I");
  const [comunico, setComunico] = useState<"S" | "N">("N");
  const [observacion, setObservacion] = useState("");
  const [fechaInicio, setFechaInicio] = useState(getHoyLocalISO());
  const [fechaFin, setFechaFin] = useState(getHoyLocalISO());
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feriados, setFeriados] = useState<Feriados>(new Map());
  // Si el que pide es docente, elige otro docente al que se le avisa por correo
  const [esDocenteUsuario, setEsDocenteUsuario] = useState(false);
  const [docenteAviso, setDocenteAviso] = useState<DocenteAviso | null>(null);
  // Cupo consultado al backend, con la clave (motivo+fechas) a la que corresponde
  const [cupoConsultado, setCupoConsultado] = useState<{ clave: string; cupo: CupoJustificacion | null } | null>(null);

  const motivoSeleccionado = motivos.find((m) => String(m.codina) === String(codina));
  const exigeDoc = requiereDocumentoJustificativo(motivoSeleccionado?.Motivo, codina);
  const reglaActiva = obtenerReglaCupo(motivoSeleccionado?.Motivo, codina);
  const cantDias = calcularDias(fechaInicio, fechaFin, feriados);

  const errFecha = errorFecha("Desde", fechaInicio, feriados) ?? errorFecha("Hasta", fechaFin, feriados);
  // Con cupo (razones particulares, excepcionales, estudio) se consulta cuánto lleva usado en el
  // año y en el mes: así el error aparece antes de enviar (el backend controla lo mismo al registrar)
  const claveCupo =
    reglaActiva && codina && fechaInicio && fechaFin && !errFecha && cantDias > 0
      ? `${codina}|${fechaInicio}|${fechaFin}`
      : null;
  const cupo = claveCupo && cupoConsultado?.clave === claveCupo ? cupoConsultado.cupo : null;
  const consultandoCupo = !!claveCupo && cupoConsultado?.clave !== claveCupo;

  useEffect(() => {
    if (!claveCupo) return;
    const [cod, desde, hasta] = claveCupo.split("|");
    const timer = setTimeout(async () => {
      const res = await getCupoJustificacionAction(cod, desde, hasta);
      setCupoConsultado({ clave: claveCupo, cupo: res });
    }, 300);
    return () => clearTimeout(timer);
  }, [claveCupo]);

  const errorLimiteCupo = (() => {
    if (errFecha) return errFecha;
    if (cantDias === 0) return "El período elegido no incluye días hábiles.";
    if (cupo?.error) return cupo.error;
    if (!reglaActiva || !reglaActiva.maxPorSolicitud) return null;
    if (cantDias > reglaActiva.maxPorSolicitud) {
      if (reglaActiva.tipo === "ESTUDIO") {
        return `Para Estudio el máximo permitido es de ${reglaActiva.maxPorSolicitud} días por examen (has seleccionado ${cantDias} días).`;
      }
      return `Para ${reglaActiva.nombre} se pueden pedir hasta ${reglaActiva.maxPorSolicitud} días por solicitud (pediste ${cantDias}).`;
    }
    return null;
  })();

  useEffect(() => {
    loadMotivos();
    getAuthUserAction().then((u) => setEsDocenteUsuario(esDocente(u?.condicion)));
    getFeriadosAction().then((lista) => {
      const mapa: Feriados = new Map(lista.map((f) => [f.fecha, f.descripcion ?? ""]));
      setFeriados(mapa);
      // Si hoy no es hábil (fin de semana o feriado), se propone el próximo día hábil
      const hoy = getHoyLocalISO();
      const sugerida = proximoHabil(hoy, mapa);
      if (sugerida !== hoy) {
        setFechaInicio((f) => (f === hoy ? sugerida : f));
        setFechaFin((f) => (f === hoy ? sugerida : f));
      }
    });
  }, []);

  const loadMotivos = async () => {
    try {
      await getMotivosAction();
      // Mapear estrictamente los 15 motivos habilitados por la Dirección
      const habilitados: Motivo[] = MOTIVOS_HABILITADOS.map((hab) => ({
        codina: hab.codina,
        Motivo: hab.label,
      }));
      setMotivos(habilitados);
      if (habilitados.length > 0) setCodina(String(habilitados[0].codina));
    } catch {
      const fallback: Motivo[] = MOTIVOS_HABILITADOS.map((hab) => ({
        codina: hab.codina,
        Motivo: hab.label,
      }));
      setMotivos(fallback);
      if (fallback.length > 0) setCodina(String(fallback[0].codina));
    }
  };

  const handleMotivoChange = (nuevoCodina: string) => {
    setCodina(nuevoCodina);
    const mSel = motivos.find((m) => String(m.codina) === String(nuevoCodina));
    if (!requiereDocumentoJustificativo(mSel?.Motivo, nuevoCodina)) {
      setFile(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (errorLimiteCupo) {
      showToast(errorLimiteCupo, "error");
      return;
    }
    if (esDocenteUsuario && !PEDIDOS_DOCENTES_HABILITADOS) return;
    if (esDocenteUsuario && !docenteAviso) {
      showToast("Elegí el docente al que se le va a avisar del pedido", "error");
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    if (file) {
      formData.append("documento", file);
    }

    const payload = {
      legajo: "", // Se asigna en el server action
      codina,
      tipo,
      comunico,
      observacion: observacion || null,
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin,
      cantidad_dias: cantDias,
      legajo_aviso: esDocenteUsuario ? docenteAviso?.legajo ?? null : null,
    };

    const res = await crearSolicitudAction(payload, file ? formData : undefined);
    
    if (res.ok) {
      if (res.error) {
        showToast(res.error, "warning");
      } else {
        showToast("Solicitud creada con éxito.", "success");
      }
      // Se vuelve al próximo día hábil (no a hoy: si hoy es feriado o fin de semana marcaría error)
      const sugerida = proximoHabil(getHoyLocalISO(), feriados);
      setFechaInicio(sugerida);
      setFechaFin(sugerida);
      setComunico("N");
      setObservacion("");
      setFile(null);
      setDocenteAviso(null);
      setCupoConsultado(null);
      onSuccess();
    } else {
      showToast(res.error || "Ocurrió un error", "error");
      // Puede haber cambiado lo usado (otra pestaña, RRHH): se vuelve a consultar el cupo
      setCupoConsultado(null);
    }
    
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto w-full">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">
        Nueva Solicitud de Justificación
      </h2>

      {/* Cuadro de Cupos y Límites Legales */}
      <CuadroCuposLimites reglaActiva={reglaActiva} cupo={cupo} consultando={consultandoCupo} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Tipo */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">Tipo</label>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value as "I" | "L")}
            required
            className="h-11 px-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800 text-sm focus:ring-2 focus:ring-fce-gold focus:border-fce-gold outline-none"
          >
            <option value="I">Inasistencia</option>
            
          </select>
        </div>

        {/* Motivo */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">Motivo</label>
          <select
            value={codina}
            onChange={(e) => handleMotivoChange(e.target.value)}
            required
            className="h-11 px-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800 text-sm focus:ring-2 focus:ring-fce-gold focus:border-fce-gold outline-none"
          >
            <option value="" disabled>Seleccionar motivo...</option>
            {motivos.map((m) => (
              <option key={m.codina} value={m.codina}>
                {m.Motivo}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Comunicó */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-gray-700">¿Se comunicó con antelación?</label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="comunico"
              value="S"
              checked={comunico === "S"}
              onChange={() => setComunico("S")}
              className="w-4 h-4 text-fce-maroon focus:ring-fce-maroon"
            />
            <span className="text-sm text-gray-800">Sí</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="comunico"
              value="N"
              checked={comunico === "N"}
              onChange={() => setComunico("N")}
              className="w-4 h-4 text-fce-maroon focus:ring-fce-maroon"
            />
            <span className="text-sm text-gray-800">No</span>
          </label>
        </div>
      </div>

      {/* Período Solicitado (Fechas) */}
      <PeriodoFechasSelector
        fechaInicio={fechaInicio}
        fechaFin={fechaFin}
        onFechaInicioChange={setFechaInicio}
        onFechaFinChange={setFechaFin}
        cantDias={cantDias}
        errorLimiteCupo={errorLimiteCupo}
      />

      {/* Observación */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-gray-700">Observaciones (Opcional)</label>
        <textarea
          value={observacion}
          onChange={(e) => setObservacion(e.target.value)}
          placeholder="Detalles adicionales..."
          className="p-3 min-h-[100px] border border-gray-300 rounded-lg bg-gray-50 text-gray-800 text-sm focus:ring-2 focus:ring-fce-gold focus:border-fce-gold outline-none resize-y"
        />
      </div>

      {/* Archivo (Solo para las categorías que lo requieren) */}
      {exigeDoc && (
        <AdjuntarDocumentoField
          file={file}
          onFileChange={setFile}
        />
      )}

      {/* Solo docentes: a quién se le avisa del pedido */}
      {esDocenteUsuario && <BuscadorDocenteAviso value={docenteAviso} onChange={setDocenteAviso} />}

      {esDocenteUsuario && !PEDIDOS_DOCENTES_HABILITADOS && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
          Las solicitudes de docentes todavía no están habilitadas por Autogestión. Por ahora, hacé el pedido
          por los medios habituales.
        </div>
      )}

      <div className="pt-4">
        <button
          type="submit"
          disabled={
            isSubmitting ||
            Boolean(errorLimiteCupo) ||
            consultandoCupo ||
            (esDocenteUsuario && (!PEDIDOS_DOCENTES_HABILITADOS || !docenteAviso))
          }
          className="w-full sm:w-auto px-8 py-3 bg-fce-maroon hover:bg-fce-maroon-dark text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
        >
          {isSubmitting ? "Enviando..." : "Enviar Solicitud"}
        </button>
      </div>
    </form>
  );
};
