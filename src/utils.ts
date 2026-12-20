import { SERVER_URL } from "./api";

// Arma la URL completa de la imagen de una pelicula (o vacio si no tiene)
export function urlImagen(ruta: string) {
  return ruta ? SERVER_URL + ruta : "";
}

export function formatearPrecio(valor: number) {
  return "$" + valor.toLocaleString("es-AR");
}

export function formatearFecha(iso: string) {
  return new Date(iso).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Argentina/Buenos_Aires",
  });
}

export function formatearHora(iso: string) {
  return new Date(iso).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  });
}

// Devuelve el dia de la semana (0 = domingo ... 6 = sabado) en hora de Argentina
export function diaDeLaSemana(iso: string) {
  const corto = new Date(iso).toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  });
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(corto);
}

// Convierte una fecha ISO al formato que pide <input type="datetime-local">
export function aInputFecha(iso: string) {
  const f = new Date(iso);
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}T${dos(f.getHours())}:${dos(f.getMinutes())}`;
}
