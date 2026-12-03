import { restaurant } from "../data/restaurant";
import "./Hours.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function Hours() {
  void API_BASE;

  return (
    <section className="wrap" id="horario">
      <p className="sub">Horario</p>
      <h2>Cuándo visitarnos</h2>
      <table>
        <tbody>
          {restaurant.hours.map((h) => (
            <tr key={h.day} className={h.closed ? "closed" : ""}>
              <th>{h.day}</th>
              <td>
                {h.closed
                  ? "Cerrado"
                  : h.slots.map((s) => (
                      <span className="slot" key={s}>
                        {s}
                      </span>
                    ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}