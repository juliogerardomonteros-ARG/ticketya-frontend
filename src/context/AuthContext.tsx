import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api } from "../api";
import type { Usuario } from "../types";

interface AuthContextType {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (token: string, usuario: Usuario) => void;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  // Al abrir la pagina, si hay token guardado pedimos los datos del usuario
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setCargando(false);
      return;
    }
    api<{ _id: string; nombre: string; email: string; rol: "user" | "admin" }>("/auth/yo")
      .then((u) => setUsuario({ id: u._id, nombre: u.nombre, email: u.email, rol: u.rol }))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setCargando(false));
  }, []);

  function iniciarSesion(token: string, usuario: Usuario) {
    localStorage.setItem("token", token);
    setUsuario(usuario);
  }

  function cerrarSesion() {
    localStorage.removeItem("token");
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return contexto;
}
