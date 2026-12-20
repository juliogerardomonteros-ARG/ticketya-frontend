import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { AvisoCandy, AvisoPresencial } from "../components/Avisos";
import Stepper from "../components/Stepper";
import Temporizador from "../components/Temporizador";
import { erroresDe, pagoSchema } from "../schemas";
import type { Cantidades, MapaButacas, Precio } from "../types";
import { formatearPrecio } from "../utils";

export default function Pago() {
  const { funcionId } = useParams();
  const ubicacion = useLocation();
  const navigate = useNavigate();
  const cantidades = ubicacion.state as Cantidades | null;

  const [precio, setPrecio] = useState<Precio | null>(null);
  const [expiraEn, setExpiraEn] = useState("");
  const [datos, setDatos] = useState({ titular: "", numero: "", vencimiento: "", cvv: "" });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    if (!cantidades) return;
    Promise.all([
      api<Precio>(`/funciones/${funcionId}/precio`, { method: "POST", body: cantidades }),
      api<MapaButacas>(`/funciones/${funcionId}/butacas`),
    ])
      .then(([p, m]) => {
        const mias = m.ocupadas.filter((o) => o.mia);
        if (mias.length === 0) {
          navigate(`/funcion/${funcionId}/butacas`, { replace: true });
          return;
        }
        setPrecio(p);
        setExpiraEn(mias[0].expiraEn || "");
      })
      .catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [funcionId]);

  const volverAButacas = useCallback(() => {
    alert("Se venció el tiempo de reserva. Elegí tus butacas de nuevo.");
    navigate(`/funcion/${funcionId}/butacas`);
  }, [navigate, funcionId]);

  // si se recargo la pagina perdimos las cantidades: volvemos al paso anterior
  if (!cantidades) return <Navigate to={`/funcion/${funcionId}/entradas`} replace />;

  async function pagar(e: FormEvent) {
    e.preventDefault();
    const resultado = pagoSchema.safeParse(datos);
    if (!resultado.success) {
      setErrores(erroresDe(resultado.error));
      return;
    }
    setErrores({});

    // No hay pasarela de pagos: liberamos las butacas y mostramos el 404
    try {
      await api(`/funciones/${funcionId}/butacas`, { method: "DELETE" });
    } catch {
      // aunque falle, seguimos: las butacas se liberan solas a los 5 minutos
    }
    navigate("/pasarela-no-disponible");
  }

  function campo(nombre: keyof typeof datos, etiqueta: string, placeholder: string, ancho = "col-12") {
    return (
      <div className={ancho}>
        <label className="form-label">{etiqueta}</label>
        <input
          className={"form-control" + (errores[nombre] ? " is-invalid" : "")}
          placeholder={placeholder}
          value={datos[nombre]}
          onChange={(e) => setDatos({ ...datos, [nombre]: e.target.value })}
        />
        <div className="invalid-feedback">{errores[nombre]}</div>
      </div>
    );
  }

  return (
    <>
      <Stepper actual={4} />
      <div className="panel">
        <div className="d-flex justify-content-between flex-wrap gap-2">
          <h2 className="titulo-seccion mb-0">Pago con tarjeta</h2>
          {expiraEn && <Temporizador expiraEn={expiraEn} onVencido={volverAButacas} />}
        </div>
        {precio && (
          <p className="texto-suave">
            {precio.cantidad} entrada(s) · Total a pagar: <strong>{formatearPrecio(precio.total)}</strong>
          </p>
        )}

        <form onSubmit={pagar} noValidate>
          <div className="row g-3">
            {campo("titular", "Titular de la tarjeta", "Como figura en la tarjeta")}
            {campo("numero", "Número de tarjeta", "1234 5678 9012 3456")}
            {campo("vencimiento", "Vencimiento", "MM/AA", "col-6")}
            {campo("cvv", "Código de seguridad", "123", "col-6")}
          </div>
          {error && <div className="alert alert-danger py-2 mt-3 mb-0">{error}</div>}
          <button className="btn btn-warning mt-4" type="submit" disabled={!precio}>
            Pagar {precio && formatearPrecio(precio.total)}
          </button>
        </form>
      </div>

      <div className="mt-3">
        <AvisoPresencial />
        <AvisoCandy />
      </div>
      <Link to={`/funcion/${funcionId}/entradas`} className="btn btn-link text-light">← Volver a las entradas</Link>
    </>
  );
}
