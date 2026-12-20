const pasos = ["Película", "Función", "Butacas", "Entradas", "Pago"];

// actual: 0 = Pelicula ... 4 = Pago
export default function Stepper({ actual }: { actual: number }) {
  return (
    <div className="stepper d-flex flex-wrap gap-2 mb-3">
      {pasos.map((nombre, i) => (
        <span key={nombre} className={"paso" + (i === actual ? " activo" : i < actual ? " hecho" : "")}>
          {nombre}
        </span>
      ))}
    </div>
  );
}
