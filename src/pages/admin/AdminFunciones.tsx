import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../../api";
import { erroresDe, funcionSchema } from "../../schemas";
import type { Cine, Funcion, Pelicula } from "../../types";
import { aInputFecha, formatearFecha, formatearHora, formatearPrecio } from "../../utils";

const vacio = { pelicula: "", cine: "", fechaHora: "", precio: "9000" };

export default function AdminFunciones() {
  const [funciones, setFunciones] = useState<Funcion[]>([]);
  const [peliculas, setPeliculas] = useState<Pelicula[]>([]);
  const [cines, setCines] = useState<Cine[]>([]);
  const [form, setForm] = useState(vacio);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  async function cargar() {
    try {
      // todas=true para ver tambien las funciones que ya pasaron
      setFunciones(await api<Funcion[]>("/funciones?todas=true"));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    cargar();
    api<Pelicula[]>("/peliculas").then(setPeliculas).catch((e) => setError(e.message));
    api<Cine[]>("/cines").then(setCines).catch((e) => setError(e.message));
  }, []);

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setError("");
    const resultado = funcionSchema.safeParse({ ...form, precio: form.precio === "" ? undefined : Number(form.precio) });
    if (!resultado.success) {
      setErrores(erroresDe(resultado.error));
      return;
    }
    setErrores({});
    try {
      const cuerpo = { ...resultado.data, fechaHora: new Date(resultado.data.fechaHora).toISOString() };
      if (editandoId) {
        await api(`/funciones/${editandoId}`, { method: "PUT", body: cuerpo });
      } else {
        await api("/funciones", { method: "POST", body: cuerpo });
      }
      cancelar();
      cargar();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function editar(f: Funcion) {
    setEditandoId(f._id);
    setForm({ pelicula: f.pelicula._id, cine: f.cine._id, fechaHora: aInputFecha(f.fechaHora), precio: String(f.precio) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelar() {
    setEditandoId(null);
    setForm(vacio);
    setErrores({});
  }

  async function borrar(f: Funcion) {
    if (!confirm("¿Eliminar esta función?")) return;
    try {
      await api(`/funciones/${f._id}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="panel">
      <h2 className="titulo-seccion">Administrar funciones</h2>

      <form onSubmit={guardar} noValidate className="mb-4">
        <h5>{editandoId ? "Editar función" : "Nueva función"}</h5>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Película</label>
            <select className={"form-select" + (errores.pelicula ? " is-invalid" : "")} value={form.pelicula} onChange={(e) => setForm({ ...form, pelicula: e.target.value })}>
              <option value="">Elegí una película</option>
              {peliculas.map((p) => <option key={p._id} value={p._id}>{p.titulo}</option>)}
            </select>
            <div className="invalid-feedback">{errores.pelicula}</div>
          </div>
          <div className="col-md-6">
            <label className="form-label">Cine</label>
            <select className={"form-select" + (errores.cine ? " is-invalid" : "")} value={form.cine} onChange={(e) => setForm({ ...form, cine: e.target.value })}>
              <option value="">Elegí un cine</option>
              {cines.map((c) => <option key={c._id} value={c._id}>{c.nombre}</option>)}
            </select>
            <div className="invalid-feedback">{errores.cine}</div>
          </div>
          <div className="col-md-6">
            <label className="form-label">Fecha y hora</label>
            <input type="datetime-local" className={"form-control" + (errores.fechaHora ? " is-invalid" : "")} value={form.fechaHora} onChange={(e) => setForm({ ...form, fechaHora: e.target.value })} />
            <div className="invalid-feedback">{errores.fechaHora}</div>
          </div>
          <div className="col-md-6">
            <label className="form-label">Precio de lista ($)</label>
            <input type="number" className={"form-control" + (errores.precio ? " is-invalid" : "")} value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} />
            <div className="invalid-feedback">{errores.precio}</div>
          </div>
        </div>
        {error && <div className="alert alert-danger py-2 mt-3 mb-0">{error}</div>}
        <div className="mt-3 d-flex gap-2">
          <button className="btn btn-warning" type="submit">{editandoId ? "Guardar cambios" : "Agregar función"}</button>
          {editandoId && <button className="btn btn-outline-light" type="button" onClick={cancelar}>Cancelar</button>}
        </div>
      </form>

      <div className="table-responsive">
        <table className="table table-dark align-middle">
          <thead>
            <tr><th>Película</th><th>Cine</th><th>Día</th><th>Hora</th><th>Precio</th><th></th></tr>
          </thead>
          <tbody>
            {funciones.map((f) => (
              <tr key={f._id}>
                <td>{f.pelicula.titulo}</td>
                <td>{f.cine.nombre}</td>
                <td className="text-capitalize">{formatearFecha(f.fechaHora)}</td>
                <td>{formatearHora(f.fechaHora)}</td>
                <td>{formatearPrecio(f.precio)}</td>
                <td className="text-end">
                  <button className="btn btn-sm btn-outline-warning me-2" onClick={() => editar(f)}>Editar</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => borrar(f)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
