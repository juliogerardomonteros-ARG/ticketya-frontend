import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { erroresDe, loginSchema } from "../schemas";
import type { Usuario } from "../types";

export default function Login() {
  const [datos, setDatos] = useState({ email: "", password: "" });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorServidor, setErrorServidor] = useState("");
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const ubicacion = useLocation();
  const desde = (ubicacion.state as { desde?: string } | null)?.desde || "/";

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErrorServidor("");

    const resultado = loginSchema.safeParse(datos);
    if (!resultado.success) {
      setErrores(erroresDe(resultado.error));
      return;
    }
    setErrores({});

    try {
      const respuesta = await api<{ token: string; usuario: Usuario }>("/auth/login", {
        method: "POST",
        body: resultado.data,
      });
      iniciarSesion(respuesta.token, respuesta.usuario);
      navigate(desde, { replace: true });
    } catch (error) {
      setErrorServidor((error as Error).message);
    }
  }

  return (
    <div className="panel mx-auto" style={{ maxWidth: 480 }}>
      <h2 className="titulo-seccion">Ingresar</h2>
      <form onSubmit={enviar} noValidate>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className={"form-control" + (errores.email ? " is-invalid" : "")}
            value={datos.email}
            onChange={(e) => setDatos({ ...datos, email: e.target.value })}
          />
          <div className="invalid-feedback">{errores.email}</div>
        </div>
        <div className="mb-3">
          <label className="form-label">Contraseña</label>
          <input
            type="password"
            className={"form-control" + (errores.password ? " is-invalid" : "")}
            value={datos.password}
            onChange={(e) => setDatos({ ...datos, password: e.target.value })}
          />
          <div className="invalid-feedback">{errores.password}</div>
        </div>
        {errorServidor && <div className="alert alert-danger py-2">{errorServidor}</div>}
        <button className="btn btn-warning w-100" type="submit">Ingresar</button>
      </form>
      <p className="mt-3 mb-0 small">
        ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
      </p>
    </div>
  );
}
