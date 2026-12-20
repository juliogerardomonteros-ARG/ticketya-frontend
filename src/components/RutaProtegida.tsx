import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Si no hay sesion manda al login. Con soloAdmin tambien pide rol admin.
export default function RutaProtegida({ children, soloAdmin = false }: { children: ReactNode; soloAdmin?: boolean }) {
  const { usuario, cargando } = useAuth();
  const ubicacion = useLocation();

  if (cargando) return <p className="text-light">Cargando...</p>;
  if (!usuario) return <Navigate to="/login" state={{ desde: ubicacion.pathname }} replace />;
  if (soloAdmin && usuario.rol !== "admin") return <Navigate to="/" replace />;

  return <>{children}</>;
}
