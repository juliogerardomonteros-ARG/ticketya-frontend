import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    navigate("/login");
  }

  return (
    <header className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-3">
      <Link to="/" className="text-decoration-none">
        <div className="subtitulo-marca">Sala de barrio desde 1952</div>
        <h1 className="marca">Cine Rívoli</h1>
      </Link>

      <div className="d-flex align-items-center gap-2 flex-wrap">
        {usuario?.rol === "admin" && (
          <>
            <Link to="/admin/peliculas" className="btn btn-sm btn-outline-warning">Admin películas</Link>
            <Link to="/admin/funciones" className="btn btn-sm btn-outline-warning">Admin funciones</Link>
          </>
        )}
        {usuario ? (
          <>
            <span className="text-light small">Hola, {usuario.nombre}</span>
            <button className="btn btn-sm btn-warning" onClick={salir}>Salir</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-sm btn-outline-light">Ingresar</Link>
            <Link to="/registro" className="btn btn-sm btn-warning">Registrarme</Link>
          </>
        )}
      </div>
    </header>
  );
}
