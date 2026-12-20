export function AvisoCandy() {
  return (
    <div className="alert alert-warning py-2 mb-2" role="alert">
      🍿 <strong>Candy bar:</strong> las bebidas y comidas (pochoclos, gaseosas, etc.) se compran directamente en el
      candy bar de cada sucursal.
    </div>
  );
}

export function AvisoPresencial() {
  return (
    <div className="alert alert-info py-2 mb-2" role="alert">
      🎟️ También podés comprar tus entradas en la <strong>boletería del cine</strong>, sin usar la web.
    </div>
  );
}
