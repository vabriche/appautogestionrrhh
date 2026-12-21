"use client";

import React, { useState } from "react";
import Image from "next/image";
import { MdCheckCircleOutline, MdErrorOutline, MdHighlightOff } from "react-icons/md";
import type { AvisoDocente } from "@/models";
import { OBTENER_LABEL_MOTIVO } from "@/constants";
import { responderAvisoAction } from "@/controllers/aviso.controller";

interface AvisoDocenteViewProps {
  token: string;
  aviso: AvisoDocente | null;
  error?: string;
}

const vista = (iso?: string | null) => (iso ? iso.split("-").reverse().join("/") : "-");

const ESTADOS: Record<string, string> = {
  A: "aceptada",
  R: "rechazada",
  C: "cancelada por el agente",
  G: "gestionada por Dirección de Personal",
  D: "gestionada por Dirección de Personal",
};

const Marco: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-dvh bg-fce-cream-light flex items-start sm:items-center justify-center p-4">
    <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-fce-gold/30 overflow-hidden">
      <div className="bg-fce-maroon px-6 py-4 border-b-4 border-fce-gold flex items-center justify-center">
        <div className="bg-fce-cream-light rounded-xl px-4 py-2">
          <Image src="/logo.svg" alt="Facultad de Ciencias Económicas" width={140} height={50} className="h-10 w-auto" />
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const Mensaje: React.FC<{ tipo: "ok" | "error"; titulo: string; texto?: string }> = ({ tipo, titulo, texto }) => (
  <div className="flex flex-col items-center text-center gap-3 py-6">
    {tipo === "ok" ? (
      <MdCheckCircleOutline size={48} className="text-emerald-600" />
    ) : (
      <MdErrorOutline size={48} className="text-red-600" />
    )}
    <h1 className="text-lg font-bold text-gray-900">{titulo}</h1>
    {texto && <p className="text-sm text-gray-600">{texto}</p>}
  </div>
);

export const AvisoDocenteView: React.FC<AvisoDocenteViewProps> = ({ token, aviso, error }) => {
  const [rechazando, setRechazando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorAccion, setErrorAccion] = useState("");
  const [resultado, setResultado] = useState<"A" | "R" | null>(null);

  if (!aviso) {
    return (
      <Marco>
        <Mensaje tipo="error" titulo="No se puede abrir el pedido" texto={error || "El enlace no es válido."} />
      </Marco>
    );
  }

  if (resultado) {
    return (
      <Marco>
        <Mensaje
          tipo="ok"
          titulo={resultado === "A" ? "Aceptaste el pedido" : "Rechazaste el pedido"}
          texto={`Ya quedó registrado. ${aviso.apellido ?? "El agente"} lo va a ver en Autogestión.`}
        />
      </Marco>
    );
  }

  if (aviso.estado !== "P") {
    return (
      <Marco>
        <Mensaje
          tipo="error"
          titulo="Este pedido ya no está pendiente"
          texto={`La solicitud ya fue ${ESTADOS[aviso.estado] ?? "resuelta"}.`}
        />
      </Marco>
    );
  }

  const responder = async (estado: "A" | "R") => {
    if (estado === "R" && !motivo.trim()) {
      setErrorAccion("Indicá el motivo del rechazo.");
      return;
    }
    setEnviando(true);
    setErrorAccion("");
    const res = await responderAvisoAction(token, estado, estado === "R" ? motivo : undefined);
    setEnviando(false);
    if (res.ok) setResultado(estado);
    else setErrorAccion(res.error || "No se pudo registrar la respuesta.");
  };

  const periodo =
    !aviso.fecha_fin || aviso.fecha_fin === aviso.fecha_inicio
      ? vista(aviso.fecha_inicio)
      : `${vista(aviso.fecha_inicio)} al ${vista(aviso.fecha_fin)}`;

  const filas: [string, string][] = [
    ["Agente", `${aviso.apellido ?? "-"} (legajo ${aviso.legajo})`],
    ["Motivo", OBTENER_LABEL_MOTIVO(aviso.codina) || aviso.motivoDesc || String(aviso.codina)],
    ["Período", periodo],
    [
      "Duración",
      aviso.media_jornada
        ? "Media jornada"
        : aviso.cantidad_dias != null
          ? `${aviso.cantidad_dias} ${aviso.cantidad_dias === 1 ? "día hábil" : "días hábiles"}`
          : "-",
    ],
    ["Avisó con antelación", aviso.comunico === "S" ? "Sí" : "No"],
    ["Comprobante", aviso.documento ? "Adjuntado" : "Sin adjuntar"],
  ];

  return (
    <Marco>
      <h1 className="text-xl font-bold text-fce-maroon">Pedido de justificación</h1>
      <p className="text-sm text-gray-600 mt-1">
        {aviso.docente_apellido ? `${aviso.docente_apellido}, te` : "Te"} eligieron para aceptar o rechazar este
        pedido.
      </p>

      <dl className="mt-5 divide-y divide-gray-100 border border-gray-100 rounded-xl">
        {filas.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
            <dt className="text-gray-500">{k}</dt>
            <dd className="font-medium text-gray-800 text-right">{v}</dd>
          </div>
        ))}
        {aviso.observacion && (
          <div className="px-4 py-2.5 text-sm">
            <dt className="text-gray-500">Observación</dt>
            <dd className="text-gray-800 whitespace-pre-wrap break-words mt-0.5">{aviso.observacion}</dd>
          </div>
        )}
      </dl>

      {rechazando && (
        <div className="mt-5 flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-700">Motivo del rechazo *</label>
          <textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            maxLength={500}
            rows={3}
            autoFocus
            placeholder="El agente va a ver este motivo"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-fce-gold outline-none"
          />
        </div>
      )}

      {errorAccion && <p className="mt-3 text-sm text-red-700">{errorAccion}</p>}

      <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
        {rechazando ? (
          <>
            <button
              type="button"
              onClick={() => {
                setRechazando(false);
                setErrorAccion("");
              }}
              disabled={enviando}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 cursor-pointer disabled:opacity-50"
            >
              Volver
            </button>
            <button
              type="button"
              onClick={() => responder("R")}
              disabled={enviando}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <MdHighlightOff size={18} /> {enviando ? "Enviando..." : "Confirmar rechazo"}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setRechazando(true)}
              disabled={enviando}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-red-100 text-red-700 hover:bg-red-200 cursor-pointer disabled:opacity-50"
            >
              Rechazar
            </button>
            <button
              type="button"
              onClick={() => responder("A")}
              disabled={enviando}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <MdCheckCircleOutline size={18} /> {enviando ? "Enviando..." : "Aceptar"}
            </button>
          </>
        )}
      </div>
    </Marco>
  );
};
