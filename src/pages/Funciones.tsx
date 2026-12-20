import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import Stepper from "../components/Stepper";
import type { Cine, Funcion, Pelicula } from "../types";
import { formatearFecha, formatearHora, formatearPrecio, urlImagen } from "../utils";

export default function Funciones() {
  const { peliculaId } = useParams();
  const [pelicula, setPelicula] = useState<Pelicula | null>(null);
  const [cines, setCines] = useState<Cine[]>([]);
  const [funciones, setFunciones] = useState<Funcion[]>([]);
  const [cineId, setCineId] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api<Pelicula>(`/peliculas/${peliculaId}`),
      api<Cine[]>("/cines"),
      api<Funcion[]>(`/funciones?pelicula=${peliculaId}`),
    ])
      .then(([p, c, f]) => {
        setPelicula(p);
        setCines(c);
        setFunciones(f);
        if (c.length > 0) setCineId(c[0]._id);
      })
      .catch((e) => setError(e.message));
  }, [peliculaId]);

  // agrupamos las funciones del cine elegido por dia
  const delCine = funciones.filter((f) => f.cine._id === cineId);
  const porDia: Record<string, Funcion[]> = {};
  for (const f of delCine) {
    const dia = formatearFecha(f.fechaHora);
    if (!porDia[dia]) porDia[dia] = [];
    porDia[dia].push(f);
  }

  return (
    <>
      <Stepper actual={1} />
      <div className="panel">
        {error && <div className="alert alert-danger">{error}</div>}
        {pelicula && (
          <div className="d-flex gap-3 align-items-start">
            {pelicula.imagen && <img src={urlImagen(pelicula.imagen)} alt={pelicula.titulo} className="poster-detalle" />}
            <div>
              <h2 className="titulo-seccion mb-0">{pelicula.titulo}</h2>
              <p className="texto-suave">
                {pelicula.genero} · {pelicula.duracionMin} min · {pelicula.clasificacion}
              </p>
              {pelicula.sinopsis && <p>{pelicula.sinopsis}</p>}
            </div>
          </div>
        )}

        <h5 className="mt-4">Elegí el cine</h5>
        <div className="d-flex gap-2 flex-wrap mb-3">
          {cines.map((c) => (
            <button
              key={c._id}
              className={"btn " + (cineId === c._id ? "btn-warning" : "btn-outline-light")}
              onClick={() => setCineId(c._id)}
            >
              {c.nombre}
              <small className="d-block">{c.direccion}</small>
            </button>
          ))}
        </div>

        <h5>Elegí el horario</h5>
        {Object.keys(porDia).length === 0 && <p className="texto-suave">No hay funciones disponibles en este cine.</p>}
        {Object.entries(porDia).map(([dia, lista]) => (
          <div key={dia} className="mb-3">
            <div className="texto-suave text-capitalize">{dia}</div>
            <div className="d-flex gap-2 flex-wrap">
              {lista.map((f) => (
                <button
                  key={f._id}
                  className="btn btn-outline-warning"
                  onClick={() => navigate(`/funcion/${f._id}/butacas`)}
                >
                  {formatearHora(f.fechaHora)} hs
                  <small className="d-block">{formatearPrecio(f.precio)}</small>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Link to="/" className="btn btn-link text-light mt-2">← Volver a la cartelera</Link>
    </>
  );
}
