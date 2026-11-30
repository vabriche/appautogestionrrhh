/**
 * Datos personales del agente logueado, devueltos por GET /biometrico/misdatos.
 * El backend toma el legajo del JWT. Los campos pueden venir en null si no están cargados.
 */
export interface DatosPersonales {
  legajo: string | number;
  apellido: string | null;
  nrodocumento: string | null;
  nrocuil: string | null;
  fechanac: string | null; // dd-mm-yyyy
  domicilio: string | null;
  cp: string | null;
  localidad: string | null;
  telefonoFijo: string | null;
  telefonoCelular: string | null;
  telefonocontacto: string | null;
  emailinstitucional: string | null;
  emailpersonal: string | null;
}
