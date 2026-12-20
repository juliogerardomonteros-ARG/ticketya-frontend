import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { AvisoCandy } from "../components/Avisos";
import Stepper from "../components/Stepper";
import Temporizador from "../components/Temporizador";
import type { Funcion, MapaButacas, Precio } from "../types";
import { diaDeLaSemana, formatearPrecio } from "../utils";

export default function Entradas() {
  const { funcionId } = useParams();
  const [funcion, setFuncion] = useState<Funcion | null>(null);
  const [misButacas, setMisButacas] = useState<string[]>([]);
  const [expiraEn, setExpiraEn] = useState("");
  const [jubilado, setJubilado] = useState(0);
  const [estudiante, setEstudiante] = useState(0);
  const [precio, setPrecio] = useState<Precio | null>(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const cantidad = misButacas.length;
  const general = cantidad - jubilado - estudiante;
  const dia = funcion ? diaDeLaSemana(funcion.fechaHora) : -1;
  const esFinDeSemana = dia === 0 || dia === 6;

  useEffect(() => {
    Promise.all([
      api<Funcion>(`/funciones/${funcionId}`),
      api<MapaButacas>(`/funciones/${funcionId}/butacas`),
    ])
      .then(([f, m]) => {
        const mias = m.ocupadas.filter((o) => o.mia);
        if (mias.length === 0) {
          navigate(`/funcion/${funcionId}/butacas`, { replace: true });
          return;
        }
        setFuncion(f);
        setMisButacas(mias.map((o) => o.fila + o.numero).sort());
        setExpiraEn(mias[0].expiraEn || "");
      })
      .catch((e) => setError(e.message));
  }, [funcionId, navigate]);

  // cada vez que cambian las cantidades le preguntamos el total al backend
  useEffect(() => {
    if (cantidad === 0) return;
    api<Precio>(`/funciones/${funcionId}/precio`, { method: "POST", body: { general, jubilado, estudiante } })
      .then(setPrecio)
      .catch((e) => setError(e.message));
  }, [funcionId, cantidad, general, jubilado, estudiante]);

  const volverAButacas = useCallback(() => {
    alert("Se venció el tiempo de reserva. Elegí tus butacas de nuevo.");
    navigate(`/funcion/${funcionId}/butacas`);
  }, [navigate, funcionId]);

  function contador(etiqueta: string, valor: number, cambiar: (n: number) => void, maximo: number, detalle: string) {
    return (
      <div className="d-flex justify-content-between align-items-center border-bottom py-2">
        <div>
          <strong>{etiqueta}</strong>
          <small className="d-block texto-suave">{detalle}</small>
        </div>
        <div className="d-flex align-items-center gap-2">
          <button className="btn btn-sm btn-outline-dark" disabled={valor <= 0} onClick={() => cambiar(valor - 1)}>−</button>
          <span style={{ minWidth: 20, textAlign: "center" }}>{valor}</span>
          <button className="btn btn-sm btn-outline-dark" disabled={valor >= maximo} onClick={() => cambiar(valor + 1)}>+</button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Stepper actual={3} />
      <div className="panel">
        <div className="d-flex justify-content-between flex-wrap gap-2">
          <h2 className="titulo-seccion mb-0">Tus entradas</h2>
          {expiraEn && <Temporizador expiraEn={expiraEn} onVencido={volverAButacas} />}
        </div>
        <p className="texto-suave">Butacas: {misButacas.join(", ")}</p>

        {funcion && (
          <div className="resumen">
            {esFinDeSemana ? (
              <>
                <div className="d-flex justify-content-between align-items-center border-bottom py-2">
                  <div>
                    <strong>General</strong>
                    <small className="d-block texto-suave">{formatearPrecio(funcion.precio)} c/u (se completa solo)</small>
                  </div>
                  <span style={{ minWidth: 20, textAlign: "center" }}>{general}</span>
                </div>
                {contador("Jubilado", jubilado, setJubilado, jubilado + general, "30% de descuento")}
                {contador("Estudiante", estudiante, setEstudiante, estudiante + general, "20% de descuento")}
              </>
            ) : (
              <p className="mb-2">
                {cantidad} entrada(s) general(es) a {formatearPrecio(funcion.precio)} c/u.
                <small className="d-block texto-suave">Los descuentos de jubilado y estudiante valen sábados y domingos.</small>
              </p>
            )}

            {precio && (
              <div className="pt-3">
                <div className="d-flex justify-content-between">
                  <span>{precio.descripcion}</span>
                  {precio.promocion === "2x1" && <span className="badge text-bg-success">2x1</span>}
                </div>
                {precio.promocion === "2x1" && (
                  <small className="texto-suave">
                    Pagás {precio.entradasAPagar} de {precio.cantidad} entradas.
                  </small>
                )}
                <div className="d-flex justify-content-between fs-4 mt-1">
                  <strong>Total</strong>
                  <strong>{formatearPrecio(precio.total)}</strong>
                </div>
              </div>
            )}
          </div>
        )}

        {error && <div className="alert alert-danger py-2 mt-3 mb-0">{error}</div>}
      </div>

      <div className="barra-continuar mt-3">
        <span>Revisá el total y seguí al pago</span>
        <button
          className="btn btn-warning"
          disabled={!precio}
          onClick={() => navigate(`/funcion/${funcionId}/pago`, { state: { general, jubilado, estudiante } })}
        >
          Continuar
        </button>
      </div>

      <div className="mt-3"><AvisoCandy /></div>
      <Link to={`/funcion/${funcionId}/butacas`} className="btn btn-link text-light">← Cambiar butacas</Link>
    </>
  );
}
