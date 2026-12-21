/**
 * Comprobantes de justificaciones: los mismos tipos y tamaño que acepta el backend
 * (utils/subirDocumento.js). El límite de las server actions (next.config.ts) tiene que ser algo
 * mayor que TAMANIO_MAXIMO_DOCUMENTO.
 */
export const ACCEPT_DOCUMENTO = ".pdf,.jpg,.jpeg,.png";
export const TAMANIO_MAXIMO_DOCUMENTO = 10 * 1024 * 1024; // 10 MB

/** Mensaje si el archivo no se puede subir, o null si está bien. */
export const errorDocumento = (file: File): string | null => {
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (!ACCEPT_DOCUMENTO.split(",").includes(ext)) {
    return "Tipo de archivo no permitido. Solo PDF, JPG o PNG.";
  }
  if (file.size > TAMANIO_MAXIMO_DOCUMENTO) {
    const mb = (file.size / 1024 / 1024).toFixed(1).replace(".", ",");
    return `El archivo pesa ${mb} MB y el máximo es 10 MB. Escanealo con menor resolución o comprimilo.`;
  }
  return null;
};
