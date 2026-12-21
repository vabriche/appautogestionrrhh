"use client";

import React, { useEffect } from "react";
import { MdClose, MdHelpOutline } from "react-icons/md";
import type { AyudaPantalla } from "@/lib/ayuda";

interface AyudaPanelProps {
  isOpen: boolean;
  onClose: () => void;
  ayuda: AyudaPantalla;
  docente: boolean;
}

/** Panel lateral con la ayuda de la pantalla actual (se abre con el botón "?" de la barra). */
export const AyudaPanel: React.FC<AyudaPanelProps> = ({ isOpen, onClose, ayuda, docente }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const secciones = ayuda.secciones.filter(
    (s) => !(s.soloDocentes && !docente) && !(s.noDocentes && docente),
  );

  return (
    <div className="fixed inset-0 z-[9999] flex justify-end">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="ayuda-titulo"
        className="relative z-10 h-full w-full max-w-md bg-white shadow-2xl flex flex-col border-l-4 border-fce-gold"
      >
        <div className="bg-fce-maroon text-white p-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <MdHelpOutline size={24} />
            </div>
            <div>
              <p className="text-white/75 text-xs font-semibold uppercase tracking-wide">Ayuda</p>
              <h2 id="ayuda-titulo" className="text-lg font-bold leading-tight">
                {ayuda.titulo}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Cerrar ayuda"
          >
            <MdClose size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <p className="text-sm text-gray-700">{ayuda.resumen}</p>
          {secciones.map((s) => (
            <section key={s.titulo}>
              <h3 className="text-sm font-bold text-fce-maroon mb-1.5">{s.titulo}</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700">
                {s.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          <p className="text-xs text-gray-500 border-t border-gray-100 pt-4">
            ¿Te queda alguna duda? Comunicate con Dirección de Personal.
          </p>
        </div>
      </aside>
    </div>
  );
};
