import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../../api";
import { erroresDe, peliculaSchema } from "../../schemas";
import type { Pelicula } from "../../types";
import { urlImagen } from "../../utils";

const vacia = {
  titulo: "",
  genero: "",
  duracionMin: "",
  clasificacion: "ATP",
  sinopsis: "",
  colorFondo: "#8b1c2c",
  colorTexto: "#f2b134",
};

export default function AdminPeliculas() {
  const [peliculas, setPeliculas] = useState<Pelicula[]>([]);
  const [form, setForm] = useState(vacia);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [archivo, setArchivo] = useState<File | null>(null); // imagen nueva elegida
  const [imagenActual, setImagenActual] = useState(""); // imagen que ya tiene la pelicula
  const [quitarImagen, setQuitarImagen] = useState(false);
  const [previa, setPrevia] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  async function cargar() {
    try {
      setPeliculas(await api<Pelicula[]>("/peliculas"));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  // vista previa de la imagen elegida (y limpieza de memoria al cambiarla)
  useEffect(() => {
    if (!archivo) {
      setPrevia("");
      return;
    }
    const url = URL.createObjectURL(archivo);
    setPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setError("");
    const resultado = peliculaSchema.safeParse({
      ...form,
      duracionMin: form.duracionMin === "" ? undefined : Number(form.duracionMin),
      imagen: archivo ?? undefined,
    });
    if (!resultado.success) {
      setErrores(erroresDe(resultado.error));
      return;
    }
    setErrores({});

    // como hay un archivo, se envia como FormData en vez de JSON
    const datos = new FormData();
    datos.append("titulo", resultado.data.titulo);
    datos.append("genero", resultado.data.genero);
    datos.append("duracionMin", String(resultado.data.duracionMin));
    datos.append("clasificacion", resultado.data.clasificacion);
    datos.append("sinopsis", resultado.data.sinopsis);
    datos.append("colorFondo", resultado.data.colorFondo);
    datos.append("colorTexto", resultado.data.colorTexto);
    if (resultado.data.imagen) datos.append("imagen", resultado.data.imagen);
    if (quitarImagen) datos.append("quitarImagen", "true");

    try {
      if (editandoId) {
        await api(`/peliculas/${editandoId}`, { method: "PUT", body: datos });
      } else {
        await api("/peliculas", { method: "POST", body: datos });
      }
      cancelar();
      cargar();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function editar(p: Pelicula) {
    setEditandoId(p._id);
    setForm({
      titulo: p.titulo,
      genero: p.genero,
      duracionMin: String(p.duracionMin),
      clasificacion: p.clasificacion,
      sinopsis: p.sinopsis,
      colorFondo: p.colorFondo,
      colorTexto: p.colorTexto,
    });
    setImagenActual(p.imagen);
    setArchivo(null);
    setQuitarImagen(false);
    setErrores({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelar() {
    setEditandoId(null);
    setForm(vacia);
    setArchivo(null);
    setImagenActual("");
    setQuitarImagen(false);
    setErrores({});
    setError("");
  }

  async function borrar(p: Pelicula) {
    if (!confirm(`¿Eliminar "${p.titulo}"? También se borran sus funciones.`)) return;
    try {
      await api(`/peliculas/${p._id}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function texto(nombre: keyof typeof vacia, etiqueta: string, tipo = "text", ancho = "col-md-6") {
    return (
      <div className={ancho}>
        <label className="form-label">{etiqueta}</label>
        <input
          type={tipo}
          className={"form-control" + (errores[nombre] ? " is-invalid" : "")}
          value={form[nombre]}
          onChange={(e) => setForm({ ...form, [nombre]: e.target.value })}
        />
        <div className="invalid-feedback">{errores[nombre]}</div>
      </div>
    );
  }

  // lo que se muestra en la vista previa: la imagen nueva, o la actual si no se quito
  const imagenAMostrar = previa || (!quitarImagen && imagenActual ? urlImagen(imagenActual) : "");

  return (
    <div className="panel">
      <h2 className="titulo-seccion">Administrar películas</h2>

      <form onSubmit={guardar} noValidate className="mb-4">
        <h5>{editandoId ? "Editar película" : "Nueva película"}</h5>
        <div className="row g-3">
          {texto("titulo", "Título")}
          {texto("genero", "Género")}
          {texto("duracionMin", "Duración (min)", "number", "col-md-4")}
          <div className="col-md-4">
            <label className="form-label">Clasificación</label>
            <select className="form-select" value={form.clasificacion} onChange={(e) => setForm({ ...form, clasificacion: e.target.value })}>
              <option>ATP</option>
              <option>+13</option>
              <option>+16</option>
              <option>+18</option>
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label">Color fondo</label>
            <input type="color" className="form-control form-control-color" value={form.colorFondo} onChange={(e) => setForm({ ...form, colorFondo: e.target.value })} />
          </div>
          <div className="col-md-2">
            <label className="form-label">Color texto</label>
            <input type="color" className="form-control form-control-color" value={form.colorTexto} onChange={(e) => setForm({ ...form, colorTexto: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label">Sinopsis</label>
            <textarea className="form-control" rows={2} value={form.sinopsis} onChange={(e) => setForm({ ...form, sinopsis: e.target.value })} />
          </div>

          <div className="col-12">
            <label className="form-label">Imagen de la película (opcional)</label>
            <div className="d-flex gap-3 align-items-start flex-wrap">
              {imagenAMostrar && <img src={imagenAMostrar} alt="Vista previa" className="miniatura-previa" />}
              <div className="flex-grow-1">
                <input
                  key={editandoId ?? "nueva"}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className={"form-control" + (errores.imagen ? " is-invalid" : "")}
                  onChange={(e) => {
                    setArchivo(e.target.files?.[0] ?? null);
                    setQuitarImagen(false);
                  }}
                />
                <div className="invalid-feedback">{errores.imagen}</div>
                <small className="texto-suave d-block mt-1">JPG, PNG o WEBP, hasta 2 MB. Mejor si es vertical (póster). Si no subís imagen, se usan los colores.</small>
                {editandoId && imagenActual && !archivo && (
                  <div className="form-check mt-2">
                    <input id="quitar" className="form-check-input" type="checkbox" checked={quitarImagen} onChange={(e) => setQuitarImagen(e.target.checked)} />
                    <label htmlFor="quitar" className="form-check-label">Quitar la imagen actual</label>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        {error && <div className="alert alert-danger py-2 mt-3 mb-0">{error}</div>}
        <div className="mt-3 d-flex gap-2">
          <button className="btn btn-warning" type="submit">{editandoId ? "Guardar cambios" : "Agregar película"}</button>
          {editandoId && <button className="btn btn-outline-light" type="button" onClick={cancelar}>Cancelar</button>}
        </div>
      </form>

      <div className="table-responsive">
        <table className="table table-dark align-middle">
          <thead>
            <tr><th></th><th>Título</th><th>Género</th><th>Duración</th><th>Clasif.</th><th></th></tr>
          </thead>
          <tbody>
            {peliculas.map((p) => (
              <tr key={p._id}>
                <td style={{ width: 56 }}>
                  <div className="miniatura-tabla" style={{ backgroundColor: p.colorFondo, backgroundImage: p.imagen ? `url(${urlImagen(p.imagen)})` : undefined }} />
                </td>
                <td>{p.titulo}</td>
                <td>{p.genero}</td>
                <td>{p.duracionMin} min</td>
                <td>{p.clasificacion}</td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-outline-warning me-2" onClick={() => editar(p)}>Editar</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => borrar(p)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
