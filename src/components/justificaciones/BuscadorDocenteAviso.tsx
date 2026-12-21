"use client";

import React, { useEffect, useRef, useState } from "react";
import { MdSearch, MdClose, MdWarningAmber } from "react-icons/md";
import type { DocenteAviso } from "@/models";
import { buscarDocentesAction } from "@/controllers/justificaciones.controller";

interface BuscadorDocenteAvisoProps {
  value: DocenteAviso | null;
  onChange: (docente: DocenteAviso | null) => void;
}

/** Pedido de un docente: buscar y elegir el docente (solo docentes) al que se le avisa por correo. */
export const BuscadorDocenteAviso: React.FC<BuscadorDocenteAvisoProps> = ({ value, onChange }) => {
  const [texto, setTexto] = useState("");
  const [resultados, setResultados] = useState<DocenteAviso[]>([]);
  const [buscando, setBuscando] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimaBusqueda = useRef("");

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const buscar = (q: string) => {
    setTexto(q);
    if (timer.current) clearTimeout(timer.current);
    const limpio = q.trim();
    if (limpio.length < 2) {
      setResultados([]);
      setBuscando(false);
      return;
    }
    setBuscando(true);
    timer.current = setTimeout(async () => {
      ultimaBusqueda.current = limpio;
      const res = await buscarDocentesAction(limpio);
      // Si mientras tanto se escribió otra cosa, esta respuesta ya no sirve
      if (ultimaBusqueda.current !== limpio) return;
      setResultados(res);
      setBuscando(false);
    }, 300);
  };

  const elegir = (d: DocenteAviso) => {
    onChange(d);
    setTexto("");
    setResultados([]);
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-gray-700">Docente a quien se avisa *</label>
      <p className="text-xs text-gray-500 -mt-1">
        Se le va a enviar un correo con el aviso del pedido. Solo se pueden elegir docentes.
      </p>

      {value ? (
        <div className="flex items-center justify-between gap-3 p-3 border border-fce-gold/40 bg-fce-cream-light rounded-lg">
          <div>
            <p className="text-sm font-semibold text-gray-800">{value.apellido}</p>
            <p className="text-xs text-gray-500">Legajo {value.legajo}</p>
            {!value.tiene_email && (
              <p className="text-xs text-amber-700 flex items-center gap-1 mt-0.5">
                <MdWarningAmber size={14} /> No tiene email institucional cargado: no le va a llegar el aviso
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs font-semibold text-fce-maroon hover:underline flex items-center gap-1 cursor-pointer"
          >
            <MdClose size={14} /> Cambiar
          </button>
        </div>
      ) : (
        <div className="relative">
          <MdSearch size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={texto}
            onChange={(e) => buscar(e.target.value)}
            placeholder="Buscar por apellido o legajo..."
            className="w-full h-11 pl-9 pr-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-800 text-sm focus:ring-2 focus:ring-fce-gold focus:border-fce-gold outline-none"
          />
          {texto.trim().length >= 2 && (
            <div className="absolute z-20 mt-1 w-full max-h-64 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
              {buscando ? (
                <p className="px-3 py-2 text-sm text-gray-500">Buscando...</p>
              ) : resultados.length === 0 ? (
                <p className="px-3 py-2 text-sm text-gray-500">No se encontraron docentes.</p>
              ) : (
                resultados.map((d) => (
                  <button
                    key={d.legajo}
                    type="button"
                    onClick={() => elegir(d)}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-fce-cream-light flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="text-gray-800">{d.apellido}</span>
                    <span className="text-xs text-gray-500 shrink-0">
                      Leg. {d.legajo}
                      {!d.tiene_email && " · sin email institucional"}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
