export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: "user" | "admin";
}

export interface Cine {
  _id: string;
  nombre: string;
  direccion: string;
}

export interface Pelicula {
  _id: string;
  titulo: string;
  genero: string;
  duracionMin: number;
  clasificacion: "ATP" | "+13" | "+16" | "+18";
  sinopsis: string;
  imagen: string; // ruta de la imagen subida, vacio si no tiene
  colorFondo: string;
  colorTexto: string;
}

export interface Funcion {
  _id: string;
  pelicula: Pelicula;
  cine: Cine;
  fechaHora: string;
  precio: number;
}

export interface ButacaOcupada {
  fila: string;
  numero: number;
  estado: "en_espera" | "vendida";
  mia: boolean;
  expiraEn?: string;
}

export interface MapaButacas {
  filas: string[];
  columnas: number;
  ocupadas: ButacaOcupada[];
}

export interface Precio {
  promocion: "2x1" | "descuentos" | "ninguna";
  descripcion: string;
  cantidad: number;
  entradasAPagar: number;
  precioUnitario: number;
  precioJubilado?: number;
  precioEstudiante?: number;
  total: number;
}

export interface Cantidades {
  general: number;
  jubilado: number;
  estudiante: number;
}
