"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MdNotificationsActive, MdClose, MdAssignment, MdBeachAccess } from "react-icons/md";
import { Button } from "@heroui/react";

interface AlertaPendientesModalProps {
  isOpen: boolean;
  onClose: () => void;
  justificaciones: number;
  vacaciones: number;
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Aviso al ingresar: el encargado tiene pedidos de su personal esperando respuesta. */
export const AlertaPendientesModal: React.FC<AlertaPendientesModalProps> = ({
  isOpen,
  onClose,
  justificaciones,
  vacaciones,
}) => {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const ir = (tab: "justificaciones" | "licencia-anual") => {
    onClose();
    router.push(`/supervision/justificaciones?tab=${tab}`);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-pendientes-titulo"
        className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-fce-gold/40 z-10 animate-scale-up"
      >
        <div className="bg-fce-maroon text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs">
              <MdNotificationsActive size={26} className="text-white" />
            </div>
            <div>
              <h2 id="modal-pendientes-titulo" className="text-lg font-bold leading-tight">
                Pedidos pendientes
              </h2>
              <p className="text-white/75 text-xs">Tu personal está esperando una respuesta</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Cerrar modal"
          >
            <MdClose size={22} />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {justificaciones > 0 && (
            <button
              type="button"
              onClick={() => ir("justificaciones")}
              className="w-full flex items-center gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50/80 hover:bg-amber-100 text-left transition-colors cursor-pointer"
            >
              <MdAssignment size={22} className="text-amber-700 shrink-0" />
              <span className="text-sm text-amber-950">
                <span className="font-semibold">
                  {plural(justificaciones, "justificación pendiente", "justificaciones pendientes")}
                </span>{" "}
                de aceptar o rechazar
              </span>
            </button>
          )}
          {vacaciones > 0 && (
            <button
              type="button"
              onClick={() => ir("licencia-anual")}
              className="w-full flex items-center gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50/80 hover:bg-amber-100 text-left transition-colors cursor-pointer"
            >
              <MdBeachAccess size={22} className="text-amber-700 shrink-0" />
              <span className="text-sm text-amber-950">
                <span className="font-semibold">
                  {plural(vacaciones, "pedido de licencia anual", "pedidos de licencia anual")}
                </span>{" "}
                sin tu visto bueno
              </span>
            </button>
          )}
        </div>

        <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-100">
          <Button
            onPress={onClose}
            className="bg-fce-maroon hover:bg-fce-maroon-dark text-white font-semibold px-6 py-2 rounded-xl text-sm shadow-sm transition-all"
          >
            Más tarde
          </Button>
        </div>
      </div>
    </div>
  );
};
