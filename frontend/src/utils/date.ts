// utils/date.ts
export function formatFecha(fecha: number | string): Date {
  if (typeof fecha === "number") {
    // Si es segundos, multiplica por 1000
    return new Date(fecha < 9999999999 ? fecha * 1000 : fecha);
  }

  if (typeof fecha === "string") {
    // Cortar microsegundos si existen
    const sinMicrosegundos = fecha.split(".")[0];
    return new Date(sinMicrosegundos);
  }

  return new Date(fecha);
}
