import { restaurant } from "../data/restaurant";

export default function Hero() {
  return (
    <section className="hero" id="inicio">
      <p className="eyebrow">Restaurante · Llano de Brujas</p>
      <h1>Mi Nono, brasa y mar en Llano de Brujas</h1>
      <p className="lead">
        Cocina española con identidad propia: tapas creativas, producto fresco
        del mar y carnes y platos a la brasa, en un espacio cercano y con alma.
      </p>
      <a className="btn" href={restaurant.whatsapp}>Reservar por WhatsApp</a>
      <a className="btn alt" href="#contacto">Cómo llegar</a>
    </section>
  );
}