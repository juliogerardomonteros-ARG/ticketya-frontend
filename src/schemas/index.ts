import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Ingresá un email válido"),
  password: z.string().min(1, "Ingresá tu contraseña"),
});

export const registroSchema = z
  .object({
    nombre: z.string().min(2, "El nombre es muy corto"),
    email: z.string().email("Ingresá un email válido"),
    password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
    repetir: z.string(),
  })
  .refine((datos) => datos.password === datos.repetir, {
    message: "Las contraseñas no coinciden",
    path: ["repetir"],
  });

export const pagoSchema = z.object({
  titular: z.string().min(3, "Ingresá el nombre del titular"),
  numero: z
    .string()
    .transform((v) => v.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{16}$/, "El número debe tener 16 dígitos")),
  vencimiento: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Usá el formato MM/AA")
    .refine((v) => {
      const [mes, anio] = v.split("/").map(Number);
      // la tarjeta vale hasta el ultimo dia del mes de vencimiento
      return new Date(2000 + anio, mes, 1) > new Date();
    }, "La tarjeta está vencida"),
  cvv: z.string().regex(/^\d{3,4}$/, "El código debe tener 3 o 4 dígitos"),
});

export const peliculaSchema = z.object({
  titulo: z.string().min(1, "Falta el título"),
  genero: z.string().min(1, "Falta el género"),
  duracionMin: z.number({ error: "Ingresá la duración" }).int().min(1, "Duración inválida"),
  clasificacion: z.enum(["ATP", "+13", "+16", "+18"]),
  sinopsis: z.string(),
  colorFondo: z.string(),
  colorTexto: z.string(),
  imagen: z
    .instanceof(File)
    .refine((f) => ["image/jpeg", "image/png", "image/webp"].includes(f.type), "La imagen debe ser JPG, PNG o WEBP")
    .refine((f) => f.size <= 2 * 1024 * 1024, "La imagen no puede pesar más de 2 MB")
    .optional(),
});

export const funcionSchema = z.object({
  pelicula: z.string().min(1, "Elegí una película"),
  cine: z.string().min(1, "Elegí un cine"),
  fechaHora: z.string().min(1, "Elegí fecha y hora"),
  precio: z.number({ error: "Ingresá el precio" }).min(1, "El precio debe ser mayor a 0"),
});

// Convierte los errores de Zod en un objeto { campo: "mensaje" } para mostrarlos en el formulario
export function erroresDe(error: z.ZodError): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const issue of error.issues) {
    const campo = String(issue.path[0]);
    if (!errores[campo]) errores[campo] = issue.message;
  }
  return errores;
}
