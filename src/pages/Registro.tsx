import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { erroresDe, registroSchema } from "../schemas";
import type { Usuario } from "../types";

export default function Registro() {
  const [datos, setDatos] = useState({ nombre: "", email: "", password: "", repetir: "" });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorServidor, setErrorServidor] = useState("");
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErrorServidor("");

    const resultado = registroSchema.safeParse(datos);
    if (!resultado.success) {
      setErrores(erroresDe(resultado.error));
      return;
    }
    setErrores({});

    try {
      const { nombre, email, password } = resultado.data;
      const respuesta = await api<{ token: string; usuario: Usuario }>("/auth/registro", {
        method: "POST",
        body: { nombre, email, password },
      });
      iniciarSesion(respuesta.token, respuesta.usuario);
      navigate("/");
    } catch (error) {
      setErrorServidor((error as Error).message);
    }
  }

  function campo(nombre: keyof typeof datos, etiqueta: string, tipo = "text") {
    return (
      <div className="mb-3">
        <label className="form-label">{etiqueta}</label>
        <input
          type={tipo}
          className={"form-control" + (errores[nombre] ? " is-invalid" : "")}
          value={datos[nombre]}
          onChange={(e) => setDatos({ ...datos, [nombre]: e.target.value })}
        />
        <div className="invalid-feedback">{errores[nombre]}</div>
      </div>
    );
  }

  return (
    <div className="panel mx-auto" style={{ maxWidth: 480 }}>
      <h2 className="titulo-seccion">Crear cuenta</h2>
      <form onSubmit={enviar} noValidate>
        {campo("nombre", "Nombre")}
        {campo("email", "Email", "email")}
        {campo("password", "Contraseña", "password")}
        {campo("repetir", "Repetir contraseña", "password")}
        {errorServidor && <div className="alert alert-danger py-2">{errorServidor}</div>}
        <button className="btn btn-warning w-100" type="submit">Registrarme</button>
      </form>
      <p className="mt-3 mb-0 small">
        ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
      </p>
    </div>
  );
}
