import { restaurant } from "../data/restaurant";

const links = [
  { href: "#inicio", label: "Inicio" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#oferta", label: "Nuestra oferta" },
  { href: "#horario", label: "Horario" },
  { href: "#preguntas", label: "Preguntas" },
  { href: "#contacto", label: "Contacto" },
];

export default function Header() {
  return (
    <header className="site-header">
      <div className="bar">
        <a className="logo-link" href="#inicio">
          <img
            src="/images/logo.jpg"
            alt="Mi Nono, restaurante"
            className="logo-img"
          />
        </a>
        <a className="btn" href={restaurant.whatsapp}>Reservar</a>
      </div>
      <nav>
        {links.map((l) => (
          <a key={l.href} href={l.href}>{l.label}</a>
        ))}
      </nav>
    </header>
  );
}