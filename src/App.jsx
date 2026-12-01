import Header from "./components/Header";
import Hero from "./components/Hero";
import Highlights from "./components/Highlights";
import About from "./components/About";
import Offer from "./components/Offer";
import Hours from "./components/Hours";
import Faq from "./components/Faq";
import Footer from "./components/Footer";
import AdminReservas from "./components/AdminReservas";
import GaleriaFotos from "./components/GaleriaFotos";

export default function App() {
  const esVistaAdmin = new URLSearchParams(window.location.search).get("admin") === "1";

  return (
    <>
      <Header />
      <main>
        {esVistaAdmin ? (
          <AdminReservas />
        ) : (
          <>
            <Hero />
            <Highlights />
            <About />
            <Offer />
            <GaleriaFotos />
            <Hours />
            <Faq />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}