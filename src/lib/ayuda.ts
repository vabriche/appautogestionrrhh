/**
 * Ayuda de cada pantalla. Se abre con el botón "?" de la barra superior y muestra la ayuda de la
 * ruta actual. Para cambiar un texto, se edita acá; para una pantalla nueva, se agrega su ruta.
 *
 * Cada sección es una lista de párrafos cortos. `soloDocentes` / `noDocentes`
 * filtran la sección según el usuario.
 */

export interface SeccionAyuda {
  titulo: string;
  items: string[];
  soloDocentes?: boolean;
  noDocentes?: boolean;
}

export interface AyudaPantalla {
  titulo: string;
  resumen: string;
  secciones: SeccionAyuda[];
}

const AYUDA: Record<string, AyudaPantalla> = {
  "/asistencia": {
    titulo: "Mis registros de asistencia",
    resumen:
      "Muestra tus marcaciones de entrada y salida, las horas trabajadas y las licencias o inasistencias cargadas por Dirección de Personal.",
    secciones: [
      {
        titulo: "Elegir el período",
        items: [
          "Al entrar se muestra el mes actual. Cambiá la fecha de inicio y la de fin para ver otro período.",
          "Si la fecha de inicio queda después de la de fin, la de fin se ajusta sola.",
        ],
      },
      {
        titulo: "Resumen del período",
        items: [
          "Días registrados: días con al menos una marcación.",
          "Horas totales: suma de las horas de todos los registros.",
          "Promedio: se calcula solo con los registros que tienen entrada y salida. Un día sin salida no cuenta para el promedio.",
          "También ves las inasistencias del año (razones particulares, estudio, etc.) y un acceso a Mis Solicitudes.",
        ],
      },
      {
        titulo: "Detalle de registros",
        items: [
          "Cada fila es una marcación: fecha, entrada, salida, horas y modalidad.",
          "Modalidad: presencial (reloj biométrico) o virtual. Las virtuales figuran como «Virt. Acreditado» o «Virt. No Acreditado» según las haya validado Dirección de Personal.",
          "Abajo están las licencias registradas en el período, con su motivo y fechas.",
        ],
      },
      {
        titulo: "Si falta un registro",
        items: [
          "Si olvidaste marcar o hay un error, pedí una justificación desde Trámites › Solicitud Justificación Inasistencia, o comunicate con Dirección de Personal.",
        ],
      },
    ],
  },

  "/asistencia/virtual": {
    titulo: "Asistencia virtual",
    resumen:
      "Permite marcar entrada y salida desde la computadora o el celular. Solo está habilitada durante el receso de vacaciones, en las fechas que fija Dirección de Personal.",
    secciones: [
      {
        titulo: "Cómo marcar",
        items: [
          "Al empezar la jornada tocá «Marcar Entrada Virtual».",
          "Al terminar tocá «Marcar Salida Virtual». La salida se habilita 10 minutos después de la entrada.",
          "Después de marcar la salida podés registrar una nueva entrada si volvés a trabajar ese día.",
        ],
      },
      {
        titulo: "Tené en cuenta",
        items: [
          "Fuera de las fechas habilitadas la pantalla lo avisa y no deja marcar.",
          "Acordate de marcar la salida. Si te la olvidás, el sistema te avisa al día siguiente.",
          "Las marcaciones virtuales las valida Dirección de Personal. Mientras tanto figuran como «Virt. No Acreditado» en Mis registros.",
        ],
      },
    ],
  },

  "/tramites": {
    titulo: "Solicitud de justificación de inasistencia",
    resumen:
      "Desde acá pedís que se justifique una inasistencia o licencia, y seguís el estado de tus pedidos en la pestaña Mis Solicitudes.",
    secciones: [
      {
        titulo: "Crear una solicitud",
        items: [
          "Elegí el tipo (inasistencia o licencia), el motivo y si avisaste con anticipación.",
          "Elegí las fechas desde y hasta. Tienen que ser días hábiles. Los sábados, domingos y feriados del medio no se cuentan.",
          "Se pueden pedir fechas pasadas.",
          "Si el motivo pide comprobante (estudio, trámites, fallecimiento, etc.) adjuntalo. Si no lo tenés ahora, podés enviarla igual y subirlo después desde Mis Solicitudes.",
          "La observación es opcional.",
        ],
      },
      {
        titulo: "Cupos y límites",
        items: [
          "Arriba del formulario ves cuánto llevás usado del motivo elegido en el año y en el mes.",
          "Si el pedido supera un límite, el error aparece antes de enviar y el botón queda deshabilitado.",
        ],
      },
      {
        titulo: "Cupos no docentes",
        noDocentes: true,
        items: [
          "Razones particulares con goce: hasta 6 días al año y 2 por mes.",
          "Permiso excepcional Art. 102: hasta 5 días al año y 2 por mes.",
          "Estudio: hasta 28 días al año y 5 por examen.",
        ],
      },
      {
        titulo: "Cupos docentes",
        soloDocentes: true,
        items: [
          "Razones particulares con goce: hasta 6 días al año y 2 por mes. Se puede pedir media jornada (un solo día, cuenta 0,5).",
          "Razones particulares sin goce: hasta 6 días al año y 2 por mes.",
          "Estudio: hasta 28 días al año. Indicá el tipo de examen: final (hasta 5 días), parcial (hasta 3) o concurso docente (hasta 3, y 3 por año).",
          "El permiso excepcional Art. 102 no corresponde a docentes.",
        ],
      },
      {
        titulo: "Aviso a otro docente",
        soloDocentes: true,
        items: [
          "Tenés que elegir otro docente. Se le envía un correo para que acepte o rechace tu pedido.",
          "Buscalo por apellido o legajo. Si no tiene email institucional cargado, no le va a llegar el aviso.",
          "Cuando responda, te llega un correo a tu email institucional.",
        ],
      },
      {
        titulo: "Fechas que no se pueden pedir",
        items: [
          "Fechas que se superponen con otra solicitud tuya pendiente o aceptada.",
          "Fechas dentro de tus vacaciones pedidas, aprobadas o gozadas.",
          "Fechas dentro de la ventana de licencia anual si todavía no pediste tu licencia anual (tramo principal). Primero pedí la licencia anual y después la justificación de los días que vas a trabajar.",
        ],
      },
      {
        titulo: "Mis Solicitudes",
        items: [
          "Estados: Pendiente (espera respuesta), Aprobado, Rechazado (con el motivo), Cancelado y Gestionado (Dirección de Personal ya la cargó).",
          "Se muestra quién aceptó o rechazó cada pedido.",
          "Podés subir o reemplazar el comprobante y editar la observación.",
          "Podés cancelar un pedido mientras su período no haya pasado. Si ya estaba aprobado, tenés que escribir el motivo de la cancelación.",
        ],
      },
    ],
  },

  "/tramites/vacaciones": {
    titulo: "Pedido de licencia anual (vacaciones)",
    resumen:
      "Muestra los días que te corresponden por periodo y permite pedir, cambiar o dar de baja tus tramos de vacaciones.",
    secciones: [
      {
        titulo: "Resumen",
        items: [
          "Por cada periodo ves los días que corresponden, los pendientes, los aprobados, los devueltos, el saldo y el vencimiento.",
        ],
      },
      {
        titulo: "Tipos de tramo",
        items: [
          "Principal: el pedido de la licencia del periodo. Es el primero que hay que pedir.",
          "Saldo: los días que te quedaron. Solo se puede pedir después del principal y tiene que empezar desde su reintegro.",
          "Compensación: aparece solo si tenés días devueltos en el periodo.",
        ],
      },
      {
        titulo: "Cómo pedir",
        items: [
          "Elegí el periodo y el tipo de tramo, la fecha de inicio (día hábil) y la cantidad de días.",
          "El sistema calcula los días a computar, el último día, la fecha de reintegro y el saldo que te queda.",
          "El principal no puede empezar más de 20 días antes del inicio habitual de la ventana.",
          "No se puede pedir en fechas que se superponen con una justificación tuya pendiente o aceptada: anulá la justificación o cambiá las fechas.",
        ],
      },
      {
        titulo: "Excepciones",
        items: [
          "Si el pedido empieza antes de la fecha preestablecida, termina después del reintegro general o deja saldo, se muestra como excepción.",
          "Lo podés pedir igual, pero tu jefe va a tener que dejar una observación al dar el visto bueno.",
        ],
      },
      {
        titulo: "Después de pedir",
        items: [
          "El pedido pasa por el visto bueno de tu jefe y después por la autorización de Dirección de Personal.",
          "Mientras tu jefe no le dio el visto bueno, podés cambiar las fechas o darlo de baja. Los días vuelven a tu saldo.",
          "Con visto bueno ya no se puede cambiar: tu jefe tiene que quitar el visto bueno.",
          "Una vez que la licencia empezó, no se puede cambiar ni dar de baja. Consultá con Dirección de Personal.",
        ],
      },
    ],
  },

  "/datos-personales": {
    titulo: "Mis datos personales",
    resumen: "Muestra tus datos de identificación, domicilio y contacto tal como están cargados en Dirección de Personal.",
    secciones: [
      {
        titulo: "Tené en cuenta",
        items: [
          "Esta pantalla es solo de consulta.",
          "El email institucional es el que se usa para los avisos por correo.",
          "Si algún dato es incorrecto o falta, comunicate con Dirección de Personal para actualizarlo.",
        ],
      },
    ],
  },

  "/supervision/personal": {
    titulo: "Asistencia por área",
    resumen: "Permite a los encargados consultar las marcaciones del personal de sus áreas.",
    secciones: [
      {
        titulo: "Filtros",
        items: [
          "Elegí el área y el rango de fechas. Solo aparecen las áreas que tenés asignadas.",
          "«Claustro Docentes» muestra los registros de todos los docentes.",
          "Con «Filtrar por persona» ves solo los registros de una persona.",
        ],
      },
      {
        titulo: "Resumen por persona",
        items: [
          "Al elegir una persona se muestran sus días registrados, las horas totales y el promedio por día.",
          "El promedio solo cuenta los días que tienen entrada y salida.",
        ],
      },
    ],
  },

  "/supervision/justificaciones": {
    titulo: "Licencias y justificaciones del área",
    resumen:
      "Acá respondés los pedidos de tu personal: justificaciones de inasistencia y pedidos de licencia anual.",
    secciones: [
      {
        titulo: "Aviso de pendientes",
        items: [
          "Al ingresar, si hay pedidos sin responder, aparece un aviso. Mientras queden pendientes, se ve un botón naranja en la barra superior.",
          "Tus propios pedidos no cuentan: a esos los responde otro encargado.",
        ],
      },
      {
        titulo: "Pestaña Justificaciones",
        items: [
          "Filtrá por área, estado y persona.",
          "Aprobá o rechazá cada pedido pendiente. Para rechazar es obligatorio escribir el motivo, que lo ve el agente.",
          "Se muestra quién aceptó o rechazó cada pedido, porque en un área puede haber más de un encargado.",
          "Un aviso indica si falta un comprobante obligatorio.",
        ],
      },
      {
        titulo: "Pestaña Licencia anual",
        items: [
          "Con tu visto bueno, el pedido pasa a Dirección de Personal para su autorización.",
          "Si el pedido tiene excepciones (empieza antes, termina después o deja saldo), tenés que escribir una observación para dar el visto bueno.",
          "Si lo rechazás, los días vuelven al saldo del agente.",
          "Podés quitar el visto bueno mientras Dirección de Personal no lo haya autorizado. El pedido vuelve a pendiente y el agente puede cambiar las fechas.",
        ],
      },
    ],
  },
};

/** Ayuda de la ruta actual, o null si la pantalla no tiene ayuda. */
export const ayudaDeRuta = (pathname: string): AyudaPantalla | null =>
  AYUDA[pathname.replace(/\/+$/, "") || "/"] ?? null;
