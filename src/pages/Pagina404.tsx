import { Link } from "react-router-dom";
import { AvisoPresencial } from "../components/Avisos";

interface Props {
  titulo?: string;
  mensaje?: string;
}

export default function Pagina404({
  titulo = "Página no encontrada",
  mensaje = "La página que buscás no existe.",
}: Props) {
  return (
    <div className="panel text-center">
      <div className="numero-404">404</div>
      <h2 className="titulo-seccion">{titulo}</h2>
      <p>{mensaje}</p>
      <AvisoPresencial />
      <Link to="/" className="btn btn-warning mt-2">Volver a la cartelera</Link>
    </div>
  );
}
