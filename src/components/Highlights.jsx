const items = [
  { n: "I", title: "Tapas creativas", text: "Más allá de lo tradicional, pensadas para compartir." },
  { n: "II", title: "Producto del mar", text: "Pescado y marisco fresco, tratado con respeto." },
  { n: "III", title: "A la brasa", text: "Carnes y platos con el sabor del fuego." },
];

export default function Highlights() {
  return (
    <section className="wrap">
      <div className="grid c3">
        {items.map((i) => (
          <div className="card" key={i.n}>
            <div className="n">{i.n}</div>
            <h3>{i.title}</h3>
            <p>{i.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}