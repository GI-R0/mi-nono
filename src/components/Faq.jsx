import { restaurant } from "../data/restaurant";

const questions = [
  { q: "¿Cómo puedo reservar?", a: `Escríbenos por WhatsApp o llámanos al ${restaurant.phone} y te confirmamos la mesa.` },
  { q: "¿Qué días abrís?", a: "Abrimos todos los días menos el martes. Viernes y sábado también por la noche, de 20:00 a 00:00." },
  { q: "¿Dónde estáis?", a: "En la Calle Mayor 55, en Llano de Brujas (Murcia)." },
  { q: "¿Trabajáis con producto fresco del mar?", a: "Sí, el producto fresco del mar es una de las bases de nuestra cocina, junto con la brasa y las tapas creativas." },
  { q: "¿Se puede celebrar un evento o ir en grupo?", a: "Escríbenos por WhatsApp con la fecha y el número de personas, y te decimos la disponibilidad." },
];

export default function Faq() {
  return (
    <section className="wrap" id="preguntas">
      <p className="sub">Preguntas frecuentes</p>
      <h2>Resuelve tus dudas</h2>
      <div className="faq">
        {questions.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
      <p className="why">
        <b>¿Por qué elegirnos?</b>
        <br />
        Cocina de brasa y mar · Ambiente familiar y atención cercana
      </p>
    </section>
  );
}