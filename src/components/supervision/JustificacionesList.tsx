"use client";

import React, { useState, useEffect } from "react";
import type { SolicitudJustificacion } from "@/models";
import {
  getSupervisionSolicitudesAction,
  actualizarSolicitudAction,
  getAreasAction,
} from "@/controllers/justificaciones.controller";
import { getAuthUserAction } from "@/controllers/auth.controller";
import { eligeArea } from "@/lib/roles";
import { showToast, ConfirmModal } from "@/components/ui";
import { SupervisionJustificacionesFilters } from "./SupervisionJustificacionesFilters";
import { SupervisionJustificacionesTable } from "./SupervisionJustificacionesTable";
import { personasDe } from "./FiltroPersona";
import { avisarCambioPendientes } from "@/lib/pendientes";

export const JustificacionesList: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [areas, setAreas] = useState<string[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>("TODAS");

  const [solicitudes, setSolicitudes] = useState<SolicitudJustificacion[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterEstado, setFilterEstado] = useState<string>("P"); // P, A, R, C, T(Todos)
  const [persona, setPersona] = useState(""); // legajo; "" = todas
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    solicitudId: number | string | null;
    nuevoEstado: "A" | "R" | null;
  }>({ isOpen: false, solicitudId: null, nuevoEstado: null });
  // Al rechazar el supervisor tiene que indicar el motivo (lo ve el agente)
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [errorMotivo, setErrorMotivo] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    const u = await getAuthUserAction();
    setUser(u);
    // T elige entre todas las áreas, A entre las que tiene asignadas
    if (eligeArea(u?.encargadoArea)) {
      const ar = await getAreasAction();
      setAreas(ar);
    }
    await loadSolicitudes("TODAS");
  };

  const loadSolicitudes = async (areaToFetch: string) => {
    setLoading(true);
    try {
      const data = await getSupervisionSolicitudesAction(areaToFetch);
      setSolicitudes(data);
    } catch {
      showToast("Error al cargar solicitudes", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAreaChange = (newArea: string) => {
    setSelectedArea(newArea);
    setPersona("");
    loadSolicitudes(newArea);
  };

  const openConfirmCambiarEstado = (
    sol: SolicitudJustificacion,
    nuevoEstado: "A" | "R"
  ) => {
    setMotivoRechazo("");
    setErrorMotivo(null);
    setConfirmModal({ isOpen: true, solicitudId: sol.id, nuevoEstado });
  };

  const executeCambiarEstado = async () => {
    if (!confirmModal.solicitudId || !confirmModal.nuevoEstado) return;
    const { solicitudId, nuevoEstado } = confirmModal;
    const motivo = motivoRechazo.trim();
    if (nuevoEstado === "R" && !motivo) {
      setErrorMotivo("Indicá el motivo del rechazo.");
      return;
    }
    setConfirmModal({ isOpen: false, solicitudId: null, nuevoEstado: null });

    const accion = nuevoEstado === "A" ? "aprobar" : "rechazar";
    setLoading(true);
    const res = await actualizarSolicitudAction(solicitudId, {
      estado: nuevoEstado,
      ...(nuevoEstado === "R" ? { motivo_rechazo: motivo } : {}),
    });
    if (res.ok) {
      avisarCambioPendientes();
      showToast(
        `Solicitud ${nuevoEstado === "A" ? "aprobada" : "rechazada"} con éxito`,
        "success"
      );
      await loadSolicitudes(selectedArea);
    } else {
      showToast(res.error || `No se pudo ${accion} la solicitud`, "error");
    }
    setLoading(false);
  };

  // Las personas salen de todo lo traído (no solo del estado elegido)
  const personas = personasDe(solicitudes);
  const filteredSolicitudes = solicitudes.filter(
    (sol) =>
      (filterEstado === "T" || sol.estado === filterEstado) &&
      (!persona || String(sol.legajo) === persona),
  );

  return (
    <div className="flex flex-col space-y-4 w-full bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <SupervisionJustificacionesFilters
        isTitular={eligeArea(user?.encargadoArea)}
        areas={areas}
        selectedArea={selectedArea}
        onAreaChange={handleAreaChange}
        filterEstado={filterEstado}
        onFilterEstadoChange={setFilterEstado}
        persona={persona}
        onPersonaChange={setPersona}
        personas={personas}
      />

      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fce-maroon"></div>
        </div>
      ) : (
        <SupervisionJustificacionesTable
          solicitudes={filteredSolicitudes}
          onAprobar={(sol) => openConfirmCambiarEstado(sol, "A")}
          onRechazar={(sol) => openConfirmCambiarEstado(sol, "R")}
        />
      )}

      {/* Modal para confirmar Aceptar/Rechazar */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, solicitudId: null, nuevoEstado: null })}
        onConfirm={executeCambiarEstado}
        title={confirmModal.nuevoEstado === "A" ? "Aprobar Solicitud" : "Rechazar Solicitud"}
        message={
          confirmModal.nuevoEstado === "A"
            ? "¿Estás seguro de que deseas aprobar esta solicitud de justificación?"
            : "¿Estás seguro de que deseas rechazar esta solicitud de justificación?"
        }
        confirmText={confirmModal.nuevoEstado === "A" ? "Sí, aprobar" : "Sí, rechazar"}
        cancelText="Volver"
        type={confirmModal.nuevoEstado === "A" ? "success" : "danger"}
        isLoading={loading}
      >
        {confirmModal.nuevoEstado === "R" && (
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-sm font-semibold text-gray-700">
              Motivo del rechazo <span className="text-red-500">*</span>
            </label>
            <textarea
              value={motivoRechazo}
              onChange={(e) => {
                setMotivoRechazo(e.target.value);
                setErrorMotivo(null);
              }}
              maxLength={500}
              autoFocus
              placeholder="Explicá por qué se rechaza (lo va a ver el agente)..."
              className="p-3 min-h-[90px] border border-gray-300 rounded-lg bg-gray-50 text-gray-800 text-sm focus:ring-2 focus:ring-fce-gold focus:border-fce-gold outline-none resize-y"
            />
            {errorMotivo && <p className="text-xs font-semibold text-red-600">{errorMotivo}</p>}
          </div>
        )}
      </ConfirmModal>
    </div>
  );
};
