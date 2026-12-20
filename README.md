# Ticketya - Frontend

Frontend de **Ticketya** (Cine Rívoli), un sistema de compra de entradas de cine para el curso de Full Stack (Rolling Code).
Stack: **React + Vite + TypeScript**, **React Router**, **Bootstrap** y **Zod** para validar formularios.

> La API está en el repo `ticketya-backend`. Hay que tenerla corriendo para que este proyecto funcione.

---

## 1. Flujo de la aplicación

Stepper: **Película → Función → Butacas → Entradas → Pago**

1. **Cartelera** (`/`): se elige la película. Incluye un botón "¿Cómo comprar?" con una guía corta de 4 pasos.
2. **Función** (`/pelicula/:id`): se elige cine (1 o 2) y horario.
3. **Butacas** (`/funcion/:id/butacas`): mapa de la sala. Requiere iniciar sesión.
   - Verde = tu selección · Gris = vendida · Naranja = en espera (la tiene otra persona) · Crema = libre.
   - Al continuar, las butacas quedan reservadas **5 minutos** (hay un contador en los pasos siguientes).
4. **Entradas** (`/funcion/:id/entradas`): tipo de entrada y total.
   - Lunes a miércoles: 2x1 · Jueves y viernes: precio de lista · Sábado y domingo: jubilado 30% y estudiante 20%.
5. **Pago** (`/funcion/:id/pago`): formulario de tarjeta validado con Zod. Al enviarlo se liberan las butacas y se muestra una **página 404 "Pasarela de pagos no disponible"** (no hay pasarela real).

Avisos fijos:
- 🍿 Bebidas y comidas se compran directamente en el candy bar de cada sucursal.
- 🎟️ También se puede comprar en la boletería del cine, sin usar la web.

**Panel admin** (solo rol admin): `/admin/peliculas` y `/admin/funciones` para crear, editar y eliminar películas y funciones. Cada película puede tener una imagen (JPG, PNG o WEBP, hasta 2 MB) con vista previa antes de guardar; si no tiene, se usan los colores elegidos.

---

## 2. Requisitos

- Node.js 20 o más nuevo (se probó con v24) y npm.
- El backend (`ticketya-backend`) corriendo en `http://localhost:4000` y con el seed cargado.

---

## 3. Cómo se creó el proyecto desde cero (historial)

```bash
# 1) crear la plantilla de Vite con React + TypeScript
npm create vite@latest . -- --template react-ts

# 2) librerías extra
npm install react-router-dom bootstrap zod
```

- `react-router-dom`: las distintas páginas (rutas).
- `bootstrap`: estilos base (grilla, botones, formularios). Se importa en `src/main.tsx`.
- `zod`: validación de formularios (login, registro, pago y admin).

Se borró el contenido de ejemplo de Vite y se crearon las carpetas dentro de `src/`.

### Estructura de carpetas

```
src/
  main.tsx              -> arranque: Router + AuthProvider + Bootstrap
  App.tsx               -> todas las rutas
  api.ts                -> función api() para llamar al backend (agrega el token)
  types.ts              -> tipos de TypeScript (Pelicula, Funcion, etc.)
  utils.ts              -> formato de precios y fechas
  index.css             -> estilos propios (rayas bordó, butacas, etc.)
  context/AuthContext   -> usuario logueado en toda la app
  schemas/index.ts      -> schemas de Zod de los formularios
  components/           -> Navbar, Stepper, Avisos, RutaProtegida, Temporizador
  pages/                -> Cartelera, Funciones, Butacas, Entradas, Pago, Login, Registro, Pagina404
  pages/admin/          -> AdminPeliculas, AdminFunciones
```

---

## 4. Cómo correr el proyecto

```bash
# 1) instalar dependencias
npm install

# 2) variables de entorno
cp .env.example .env      # en PowerShell: copy .env.example .env

# 3) servidor de desarrollo
npm run dev
```

Abrir <http://localhost:5173>.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Revisa los tipos y genera la carpeta `dist/` |
| `npm run lint` | Revisa el código |
| `npm run preview` | Sirve la versión compilada |

`.env`:
```
VITE_API_URL=http://localhost:4000/api
```

### Orden para probar todo

1. Configurar MongoDB Atlas y correr `npm run seed` en el backend (ver el README del backend).
2. Levantar el backend: `npm run dev` (puerto 4000).
3. Levantar el frontend: `npm run dev` (puerto 5173).
4. Entrar con `demo@ticketya.com` / `Demo1234`, o con el admin `admin@ticketya.com` / `Admin1234`.

---

## 5. Cómo funciona por dentro (resumen)

- **Sesión:** al hacer login el backend devuelve un token JWT. Se guarda en `localStorage` y `api.ts` lo manda en cada pedido. `AuthContext` guarda el usuario.
- **Rutas protegidas:** `RutaProtegida` redirige a `/login` si no hay sesión; con `soloAdmin` también exige rol admin.
- **Validación:** cada formulario usa `schema.safeParse(datos)`. Si hay errores, `erroresDe()` los convierte en `{ campo: mensaje }` y se muestran con las clases `is-invalid` de Bootstrap.
- **Imágenes:** el formulario de películas se envía como `FormData` (no JSON) porque lleva un archivo; `api.ts` detecta eso solo. Las tarjetas usan la imagen como fondo con proporción fija 3:4 (`object-fit`/`background-size: cover`) y un degradado oscuro para que el título se lea.
- **Precio:** el total lo calcula el backend (`POST /funciones/:id/precio`), así las reglas están en un solo lugar.
- **Reserva de butacas:** el estado vive en el backend. Al refrescar la página, las butacas que reservaste siguen marcadas mientras no pasen los 5 minutos.
- **Pago:** el formulario valida titular, número (16 dígitos), vencimiento (MM/AA, no vencida) y código de seguridad. Si todo está bien, llama a `DELETE /funciones/:id/butacas` y navega a `/pasarela-no-disponible`.
- Las fechas se muestran en hora de Argentina.

---

## 6. Publicar en Vercel

1. En <https://vercel.com/new> importá este repo (Vercel detecta Vite solo).
2. En *Environment Variables* cargá `VITE_API_URL` = la URL del backend en Vercel **terminada en `/api`** (ej: `https://ticketya-backend.vercel.app/api`).
3. Deploy. El archivo `vercel.json` hace que las rutas de React Router no den 404 al recargar.
4. Si cambiás `VITE_API_URL`, hay que **redesplegar**, porque Vite guarda ese valor al compilar.
5. Después cargá la URL del frontend como `CLIENT_URL` en el backend.

## 7. Para subir a GitHub

- No subas el archivo `.env` (ya está en `.gitignore`).
- Antes de hacer commit, revisá con qué nombre y email vas a firmar: `git config user.name` y `git config user.email`.
