// Funcion para hablar con el backend. Agrega el token solo si el usuario inicio sesion.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

// Direccion del servidor sin "/api" (sirve para armar la URL de las imagenes)
export const SERVER_URL = API_URL.replace(/\/api$/, "");

export async function api<T>(ruta: string, opciones: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = localStorage.getItem("token");
  // si mandamos un FormData (archivos) el navegador pone solo el Content-Type
  const esFormData = opciones.body instanceof FormData;

  const respuesta = await fetch(API_URL + ruta, {
    method: opciones.method || "GET",
    headers: {
      ...(esFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: opciones.body ? (esFormData ? (opciones.body as FormData) : JSON.stringify(opciones.body)) : undefined,
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(datos.mensaje || "Ocurrió un error");
  }
  return datos as T;
}
