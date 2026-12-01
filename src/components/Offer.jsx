const items = [
  { n: "01", title: "Tapas creativas", text: "Una carta de tapas que va más allá de lo conocido, para pedir varias y compartir en la mesa." },
  { n: "02", title: "Producto fresco del mar", text: "Pescados y mariscos frescos, con una cocina que respeta el sabor del producto." },
  { n: "03", title: "Carnes y platos a la brasa", text: "El fuego como seña de identidad: carnes y platos hechos a la brasa." },
];

export default function Offer() {
  return (
    <section className="wrap" id="oferta">
      <p className="sub">Nuestra oferta</p>
      <h2>Tapas, mar y brasa</h2>
      {items.map((i) => (
        <div className="offer" key={i.n}>
          <div className="n">{i.n}</div>
          <div>
            <h3>{i.title}</h3>
            <p>{i.text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}