import { restaurant } from "../data/restaurant";

export default function Footer() {
  return (
    <footer id="contacto">
      <div className="fgrid">
        <div>
          <a className="logo-link" href="#inicio">
            <img
              src="/images/logo.jpg"
              alt="Mi Nono, restaurante"
              className="footer-logo"
            />
          </a>
          <p>Cocina española con identidad propia, a la brasa y con producto fresco del mar.</p>
        </div>
        <div>
          <h3>Contacto</h3>
          <p><a href={`tel:${restaurant.phoneTel}`}>{restaurant.phone}</a></p>
          <p><a href={restaurant.whatsapp}>WhatsApp</a></p>
          <p>
            <a href={restaurant.maps} rel="noopener">
              {restaurant.address[0]}
              <br />
              {restaurant.address[1]}
            </a>
          </p>
        </div>
        <div>
          <h3>Síguenos</h3>
          <p>
            <a href={restaurant.instagram} rel="noopener">
              Instagram {restaurant.instagramHandle}
            </a>
          </p>
        </div>
      </div>
      <div className="copy">© {restaurant.name} · Llano de Brujas, Murcia</div>
    </footer>
  );
}