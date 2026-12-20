import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import RutaProtegida from "./components/RutaProtegida";
import Cartelera from "./pages/Cartelera";
import Funciones from "./pages/Funciones";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Butacas from "./pages/Butacas";
import Entradas from "./pages/Entradas";
import Pago from "./pages/Pago";
import Pagina404 from "./pages/Pagina404";
import AdminPeliculas from "./pages/admin/AdminPeliculas";
import AdminFunciones from "./pages/admin/AdminFunciones";

export default function App() {
  return (
    <div className="contenedor">
      <Navbar />
      <Routes>
        <Route path="/" element={<Cartelera />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/pelicula/:peliculaId" element={<Funciones />} />

        {/* Desde las butacas hay que haber iniciado sesion */}
        <Route path="/funcion/:funcionId/butacas" element={<RutaProtegida><Butacas /></RutaProtegida>} />
        <Route path="/funcion/:funcionId/entradas" element={<RutaProtegida><Entradas /></RutaProtegida>} />
        <Route path="/funcion/:funcionId/pago" element={<RutaProtegida><Pago /></RutaProtegida>} />

        <Route path="/admin/peliculas" element={<RutaProtegida soloAdmin><AdminPeliculas /></RutaProtegida>} />
        <Route path="/admin/funciones" element={<RutaProtegida soloAdmin><AdminFunciones /></RutaProtegida>} />

        {/* El pago con tarjeta siempre termina aca: no hay pasarela de pagos */}
        <Route
          path="/pasarela-no-disponible"
          element={<Pagina404 titulo="Pasarela de pagos no disponible" mensaje="Por ahora no podemos procesar pagos con tarjeta. Tus butacas fueron liberadas." />}
        />
        <Route path="*" element={<Pagina404 />} />
      </Routes>
    </div>
  );
}
