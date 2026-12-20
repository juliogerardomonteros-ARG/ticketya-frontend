import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import Stepper from "../components/Stepper";
import type { Funcion, MapaButacas } from "../types";
import { formatearFecha, formatearHora } from "../utils";

const MAXIMO = 8;

export default function Butacas() {
  const { funcionId } = useParams();
  const [funcion, setFuncion] = useState<Funcion | null>(null);
  const [mapa, setMapa] = useState<MapaButacas | null>(null);
  const [seleccion, setSeleccion] = useState<string[]>([]); // ej: ["A1", "A2"]
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const cargar = useCallback(async () => {
    try {
      const [f, m] = await Promise.all([
        api<Funcion>(`/funciones/${funcionId}`),
        api<MapaButacas>(`/funciones/${funcionId}/butacas`),
      ]);
      setFuncion(f);
      setMapa(m);
      // si el usuario ya tenia butacas en espera, las dejamos marcadas
      setSeleccion(m.ocupadas.filter((o) => o.mia).map((o) => o.fila + o.numero));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [funcionId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function clickButaca(fila: string, numero: number) {
    const codigo = fila + numero;
    const ocupada = mapa?.ocupadas.find((o) => o.fila === fila && o.numero === numero);
    if (ocupada && !ocupada.mia) return; // vendida o en espera de otra persona

    setError("");
    if (seleccion.includes(codigo)) {
      setSeleccion(seleccion.filter((s) => s !== codigo));
    } else if (seleccion.length >= MAXIMO) {
      setError(`Podés elegir hasta ${MAXIMO} butacas`);
    } else {
      setSeleccion([...seleccion, codigo]);
    }
  }

  function claseButaca(fila: string, numero: number) {
    const codigo = fila + numero;
    if (seleccion.includes(codigo)) return "butaca seleccionada";
    const ocupada = mapa?.ocupadas.find((o) => o.fila === fila && o.numero === numero);
    if (ocupada && !ocupada.mia) return ocupada.estado === "vendida" ? "butaca vendida" : "butaca en-espera";
    return "butaca libre";
  }

  async function continuar() {
    try {
      const butacas = seleccion.map((s) => ({ fila: s[0], numero: Number(s.slice(1)) }));
      await api(`/funciones/${funcionId}/butacas`, { method: "PUT", body: { butacas } });
      navigate(`/funcion/${funcionId}/entradas`);
    } catch (e) {
      setError((e as Error).message);
      cargar(); // actualizamos el mapa para ver que cambio
    }
  }

  return (
    <>
      <Stepper actual={2} />
      <div className="panel">
        <h2 className="titulo-seccion mb-0">Elegí tus butacas</h2>
        {funcion && (
          <p className="texto-suave">
            {funcion.pelicula.titulo} · {funcion.cine.nombre} · <span className="text-capitalize">{formatearFecha(funcion.fechaHora)}</span>{" "}
            {formatearHora(funcion.fechaHora)} hs
          </p>
        )}

        <div className="pantalla">PANTALLA</div>

        {mapa && (
          <div className="sala">
            {mapa.filas.map((fila) => (
              <div className="fila-sala" key={fila}>
                <span className="letra-fila">{fila}</span>
                {Array.from({ length: mapa.columnas }, (_, i) => i + 1).map((numero) => (
                  <button
                    key={numero}
                    type="button"
                    className={claseButaca(fila, numero)}
                    onClick={() => clickButaca(fila, numero)}
                    title={`${fila}${numero}`}
                  >
                    {numero}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}

        <div className="leyenda">
          <span><i className="butaca libre" /> Libre</span>
          <span><i className="butaca seleccionada" /> Tu selección</span>
          <span><i className="butaca en-espera" /> En espera (otra persona)</span>
          <span><i className="butaca vendida" /> Vendida</span>
        </div>

        {error && <div className="alert alert-danger py-2 mt-3 mb-0">{error}</div>}
      </div>

      <div className="barra-continuar mt-3">
        <span>
          {seleccion.length === 0 ? "Todavía no elegiste butacas" : `Butacas: ${[...seleccion].sort().join(", ")}`}
          <small className="d-block">Al continuar, las butacas quedan reservadas por 5 minutos.</small>
        </span>
        <button className="btn btn-warning" disabled={seleccion.length === 0} onClick={continuar}>
          Continuar
        </button>
      </div>
      <Link to={funcion ? `/pelicula/${funcion.pelicula._id}` : "/"} className="btn btn-link text-light mt-2">
        ← Cambiar horario
      </Link>
    </>
  );
}
