"use client";

import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import React, { useCallback, useEffect, useState, useRef } from "react";
import { IoMdMenu } from "react-icons/io";
import { MdVpnKey, MdLogout, MdPerson, MdNotificationsActive, MdHelpOutline } from "react-icons/md";
import Sidebar from "./Sidebar";
import { ChangePasswordModal } from "../auth/ChangePasswordModal";
import { AlertaSalidaModal } from "../asistencia/AlertaSalidaModal";
import { AlertaPendientesModal } from "../supervision/AlertaPendientesModal";
import { Button } from "@heroui/react";
import { logoutAction, getAuthUserAction } from "@/controllers/auth.controller";
import { getAlertaSalidaAction } from "@/controllers/asistencia.controller";
import { getPendientesSupervisorAction } from "@/controllers/supervision.controller";
import type { AuthUser } from "@/models";
import { esDocente, esEncargado, rutaInicio } from "@/lib/roles";
import { ayudaDeRuta } from "@/lib/ayuda";
import { AyudaPanel } from "./AyudaPanel";
import { EVENTO_PENDIENTES } from "@/lib/pendientes";

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [isSideBarOpen, setIsSideBarOpen] = useState<boolean>(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState<boolean>(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [alertaSalida, setAlertaSalida] = useState<{
    isOpen: boolean;
    fecha?: string;
    hentrada?: string;
  }>({ isOpen: false });
  // Encargados: pedidos de su personal sin responder (una vez por ingreso)
  const [pendientes, setPendientes] = useState<{
    isOpen: boolean;
    justificaciones: number;
    vacaciones: number;
  }>({ isOpen: false, justificaciones: 0, vacaciones: 0 });

  // Ayuda: ruta en la que se abrió (al cambiar de pantalla queda cerrada sola)
  const [ayudaAbiertaEn, setAyudaAbiertaEn] = useState<string | null>(null);
  const ayuda = ayudaDeRuta(pathname);
  const cerrarAyuda = useCallback(() => setAyudaAbiertaEn(null), []);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const alertaCheckedRef = useRef(false);
  const totalPendientes = pendientes.justificaciones + pendientes.vacaciones;

  // Vuelve a contar los pendientes; si ya no queda ninguno se cierra el aviso
  const refrescarPendientes = useCallback(
    () =>
      getPendientesSupervisorAction().then((p) => {
        setPendientes((prev) => ({
          ...p,
          isOpen: prev.isOpen && p.justificaciones + p.vacaciones > 0,
        }));
        return p;
      }),
    [],
  );

  // Cargar usuario autenticado y verificar alerta de salida (una sola vez por sesión)
  useEffect(() => {
    if (pathname === "/login") {
      setUser(null);
      alertaCheckedRef.current = false;
      // Al volver a ingresar se vuelve a avisar de los pendientes
      try {
        Object.keys(sessionStorage)
          .filter((k) => k.startsWith("alerta_pendientes_vista_"))
          .forEach((k) => sessionStorage.removeItem(k));
      } catch {}
      return;
    }

    if (!user) {
      getAuthUserAction().then(async (u) => {
        setUser(u);
        if (u?.legajo && !alertaCheckedRef.current) {
          alertaCheckedRef.current = true;
          const resAlerta = await getAlertaSalidaAction();
          if (resAlerta?.alertaOlvidoSalida && resAlerta.fecha) {
            const storageKey = `alerta_salida_vista_${u.legajo}_${resAlerta.fecha}`;
            const yaVista = sessionStorage.getItem(storageKey);
            if (!yaVista) {
              setAlertaSalida({
                isOpen: true,
                fecha: resAlerta.fecha,
                hentrada: resAlerta.hentrada,
              });
            }
          }

          const clavePendientes = `alerta_pendientes_vista_${u.legajo}`;
          let yaAvisado = false;
          try {
            yaAvisado = !!sessionStorage.getItem(clavePendientes);
          } catch {}
          if (esEncargado(u.encargadoArea)) {
            // El contador de la barra se carga siempre; el modal, una sola vez por ingreso
            const p = await refrescarPendientes();
            if (!yaAvisado) {
              try {
                sessionStorage.setItem(clavePendientes, "true");
              } catch {}
              if (p.justificaciones > 0 || p.vacaciones > 0) {
                setPendientes((prev) => ({ ...prev, isOpen: true }));
              }
            }
          }
        }
      });
    }
  }, [pathname, user, refrescarPendientes]);

  // Encargados: el contador se actualiza al cambiar de pantalla y al resolver un pedido
  const esSupervisor = !!user && esEncargado(user.encargadoArea);
  useEffect(() => {
    if (!esSupervisor || pathname === "/login") return;
    refrescarPendientes().catch(() => {});
  }, [esSupervisor, pathname, refrescarPendientes]);

  useEffect(() => {
    if (!esSupervisor) return;
    const alCambiar = () => {
      refrescarPendientes().catch(() => {});
    };
    window.addEventListener(EVENTO_PENDIENTES, alCambiar);
    return () => window.removeEventListener(EVENTO_PENDIENTES, alCambiar);
  }, [esSupervisor, refrescarPendientes]);

  // Cerrar menús al cambiar de ruta
  useEffect(() => {
    setIsSideBarOpen(false);
    setIsUserMenuOpen(false);
  }, [pathname]);

  // Cerrar menú de usuario al hacer click afuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };

    if (isUserMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isUserMenuOpen]);

  // No mostrar el Header en la vista de Login
  // Sin Header en el login ni en la página pública del aviso por correo
  if (pathname === "/login" || pathname.startsWith("/aviso/")) return null;

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await logoutAction();
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {/* Sidebar y backdrop */}
      {isSideBarOpen && (
        <>
          <Sidebar setIsSideBarOpen={setIsSideBarOpen} />
          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsSideBarOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setIsSideBarOpen(false);
            }}
            aria-label="Cerrar menú lateral"
            className="fixed inset-0 bg-black/40 z-[9998] transition-opacity"
          />
        </>
      )}

      {/* Barra de navegación superior */}
      <header className="h-[15dvh] relative top-0 w-full bg-fce-maroon flex items-center px-6 md:px-10 text-fce-cream-light justify-between z-[50] border-b-4 border-fce-gold shadow-md">
        {/* Botón Menú Hamburguesa */}
        <Button
          onPress={() => setIsSideBarOpen(true)}
          isIconOnly
          aria-label="Abrir menú"
          className="bg-transparent text-white hover:bg-white/10 w-12 h-12 rounded-xl transition-colors cursor-pointer"
        >
          <IoMdMenu size={30} />
        </Button>

        {/* Logo Institucional */}
        <button
          onClick={() =>
            router.push(rutaInicio(user?.encargadoArea))
          }
          className="flex items-center h-2/3 bg-fce-cream-light rounded-xl px-5 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all cursor-pointer"
          aria-label="Ir al inicio"
        >
          <Image
            src="/logo.svg"
            alt="Logo Facultad de Ciencias Económicas"
            width={160}
            height={60}
            className="h-3/4 w-auto object-contain"
            priority
          />
        </button>

        {/* Acciones del lado derecho: Dropdown de Usuario */}
        <div className="flex items-center gap-3">
          {/* Aviso de pendientes: queda visible mientras haya pedidos sin responder */}
          {esSupervisor && totalPendientes > 0 && (
            <button
              type="button"
              onClick={() => setPendientes((p) => ({ ...p, isOpen: true }))}
              title={`${pendientes.justificaciones} justificaciones y ${pendientes.vacaciones} pedidos de licencia anual sin responder`}
              aria-label={`${totalPendientes} pedidos pendientes`}
              className="relative flex items-center gap-2 h-12 px-3 sm:px-4 rounded-xl bg-amber-500 text-white font-semibold text-sm shadow-sm hover:bg-amber-600 transition-colors cursor-pointer"
            >
              <MdNotificationsActive size={22} className="animate-pulse" />
              <span className="hidden sm:inline">
                {totalPendientes} {totalPendientes === 1 ? "pendiente" : "pendientes"}
              </span>
              <span className="sm:hidden absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-red-600 text-[11px] leading-5 text-center">
                {totalPendientes}
              </span>
            </button>
          )}

          {/* Ayuda de la pantalla actual */}
          {ayuda && (
            <Button
              isIconOnly
              aria-label="Ayuda de esta pantalla"
              onPress={() => setAyudaAbiertaEn(pathname)}
              className="rounded-full w-12 h-12 bg-fce-maroon-mid text-white border-fce-gold/50 hover:border-fce-gold flex items-center justify-center cursor-pointer"
            >
              <MdHelpOutline size={26} />
            </Button>
          )}

          {/* Menú de Usuario desplegable */}
          <div className="relative" ref={userMenuRef}>
            <Button
              isIconOnly
              aria-label="Menú de usuario"
              aria-expanded={isUserMenuOpen}
              onPress={() => setIsUserMenuOpen((prev) => !prev)}
              className={`rounded-full w-12 h-12 transition-all flex items-center justify-center cursor-pointer ${
                isUserMenuOpen
                  ? "bg-fce-cream-light text-fce-maroon shadow-md scale-105"
                  : "bg-fce-maroon-mid text-white border-fce-gold/50 hover:border-fce-gold"
              }`}
            >
              <MdPerson size={24} />
            </Button>

            {/* Dropdown flotante */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-fce-gold/30 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* Cabecera del usuario */}
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/70 rounded-t-xl">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-fce-maroon/10 text-fce-maroon flex items-center justify-center font-bold text-xs">
                      <MdPerson size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-800 leading-tight">
                        {user ? user.apellido : "Mi Cuenta"}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {user ? `Legajo: ${user.legajo}` : "Sesión activa"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Opciones del menú */}
                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      setIsPasswordModalOpen(true);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-fce-cream-light/60 hover:text-fce-maroon flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <div className="p-1.5 rounded-lg bg-gray-100 text-fce-maroon">
                      <MdVpnKey size={16} />
                    </div>
                    <span className="font-medium">Cambiar contraseña</span>
                  </button>

                  <div className="border-t border-gray-100 my-1" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <div className="p-1.5 rounded-lg bg-red-100/70 text-red-600">
                      <MdLogout size={16} />
                    </div>
                    <span className="font-medium">Cerrar sesión</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Modal de Cambio de Contraseña */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        defaultLegajo={user?.legajo}
        onClose={() => setIsPasswordModalOpen(false)}
      />

      {/* Modal de Alerta de Salida No Registrada */}
      <AlertaSalidaModal
        isOpen={alertaSalida.isOpen}
        fecha={alertaSalida.fecha}
        hentrada={alertaSalida.hentrada}
        onClose={() => {
          if (user?.legajo && alertaSalida.fecha) {
            sessionStorage.setItem(
              `alerta_salida_vista_${user.legajo}_${alertaSalida.fecha}`,
              "true"
            );
          }
          setAlertaSalida({ isOpen: false });
        }}
      />

      {/* Aviso de pedidos pendientes del personal (después del de salida, si hubo) */}
      <AlertaPendientesModal
        isOpen={pendientes.isOpen && !alertaSalida.isOpen}
        justificaciones={pendientes.justificaciones}
        vacaciones={pendientes.vacaciones}
        onClose={() => setPendientes((p) => ({ ...p, isOpen: false }))}
      />

      {ayuda && (
        <AyudaPanel
          isOpen={ayudaAbiertaEn === pathname}
          onClose={cerrarAyuda}
          ayuda={ayuda}
          docente={esDocente(user?.condicion)}
        />
      )}
    </>
  );
};

export default Header;
