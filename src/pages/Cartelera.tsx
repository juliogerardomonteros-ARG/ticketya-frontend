import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { AvisoCandy, AvisoPresencial } from "../components/Avisos";
import Stepper from "../components/Stepper";
import type { Pelicula } from "../types";
import { urlImagen } from "../utils";

export default function Cartelera() {
  const [peliculas, setPeliculas] = useState<Pelicula[]>([]);
  const [elegida, setElegida] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [verGuia, setVerGuia] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api<Pelicula[]>("/peliculas")
      .then(setPeliculas)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <Stepper actual={0} />

      <div className="panel">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
          <div>
            <h2 className="titulo-seccion mb-0">En cartelera</h2>
            <p className="texto-suave">Elegí qué querés ver</p>
          </div>
          <button className="btn btn-sm btn-outline-warning" onClick={() => setVerGuia(!verGuia)}>
            {verGuia ? "Cerrar guía" : "¿Cómo comprar?"}
          </button>
        </div>

        {verGuia && (
          <ol className="guia">
            <li><strong>Elegí</strong> la película y el horario de la función.</li>
            <li><strong>Marcá</strong> tus butacas en el mapa de la sala.</li>
            <li><strong>Indicá</strong> el tipo de entrada (general, jubilado o estudiante).</li>
            <li><strong>Pagá</strong> con tarjeta, o comprá en la boletería del cine.</li>
          </ol>
        )}

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="row g-3 mt-1">
          {peliculas.map((p) => (
            <div className="col-6 col-md-3" key={p._id}>
              <button
                type="button"
                className={"tarjeta-pelicula" + (elegida === p._id ? " elegida" : "")}
                onClick={() => setElegida(p._id)}
              >
                <div
                  className={"portada" + (p.imagen ? " con-imagen" : "")}
                  style={{
                    backgroundColor: p.colorFondo,
                    color: p.colorTexto,
                    backgroundImage: p.imagen ? `url(${urlImagen(p.imagen)})` : undefined,
                  }}
                >
                  <span className="etiqueta-clasif">{p.clasificacion}</span>
                  <span className="titulo-peli">{p.titulo}</span>
                </div>
                <div className="pie-peli">
                  <span>{p.genero}</span>
                  <span>{p.duracionMin} min</span>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="barra-continuar mt-3">
        <span>{elegida ? "Película elegida. ¡Seguí con el horario!" : "Elegí una película para empezar"}</span>
        <button className="btn btn-warning" disabled={!elegida} onClick={() => navigate(`/pelicula/${elegida}`)}>
          Continuar
        </button>
      </div>

      <div className="mt-3">
        <AvisoPresencial />
        <AvisoCandy />
      </div>
    </>
  );
}
