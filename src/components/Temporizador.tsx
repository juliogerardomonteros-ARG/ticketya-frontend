import { useEffect, useState } from "react";

// Muestra cuanto falta para que venza la reserva. Al llegar a 0 avisa con onVencido.
export default function Temporizador({ expiraEn, onVencido }: { expiraEn: string; onVencido: () => void }) {
  const [segundos, setSegundos] = useState(() => Math.max(0, Math.floor((new Date(expiraEn).getTime() - Date.now()) / 1000)));

  useEffect(() => {
    const id = setInterval(() => {
      const restan = Math.max(0, Math.floor((new Date(expiraEn).getTime() - Date.now()) / 1000));
      setSegundos(restan);
      if (restan === 0) {
        clearInterval(id);
        onVencido();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [expiraEn, onVencido]);

  const min = String(Math.floor(segundos / 60)).padStart(2, "0");
  const seg = String(segundos % 60).padStart(2, "0");

  return (
    <span className="badge text-bg-warning fs-6">
      ⏱ Tus butacas se liberan en {min}:{seg}
    </span>
  );
}
