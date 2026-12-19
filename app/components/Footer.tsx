import Icon from "./Icon";
import Link from "next/link";
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <img src="/editorial/logo-piedra.webp" alt="SIERRA" width="160" height="45" />
        <p>
          Un documental de Juan F. Montes
          <br />
          San Juan · Argentina
        </p>
        <a
          href="https://www.instagram.com/sierra.docu/"
          target="_blank"
          rel="noreferrer"
        >
          @sierra.docu <Icon name="arrow" />
        </a>
      </div>
      <nav className="footer-mapa" aria-label="Mapa del sitio">
        <Link href="/sinopsis">La película</Link>
        <Link href="/trailer">Tráiler</Link>
        <Link href="/galeria">Imágenes</Link>
        <Link href="/equipo">Equipo</Link>
        <Link href="/prensa">Prensa</Link>
        <Link href="/tienda">Tienda</Link>
        <a href="/jugar">Jugar</a>
        <Link href="/contacto">Contacto</Link>
        <a className="footer-arriba" href="#contenido">Volver arriba <span aria-hidden="true">↑</span></a>
      </nav>
      <div className="footer-thanks">
        <span>Agradecimiento</span>
        <a href="https://nielsenexpediciones.com.ar" target="_blank" rel="noreferrer">
          <img src="/editorial/nielsen-piedra.png" alt="Nielsen Logística y Expediciones" width="151" height="36" />
        </a>
        <p>A Nielsen Expediciones, que nos llevó a una de las últimas expediciones a la sierra.</p>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} SIERRA</span>
        <span>La memoria también habita el paisaje.</span>
        <Link href="/tienda">Tienda</Link>
        <Link href="/tienda/arrepentimiento">Botón de arrepentimiento</Link>
        <Link href="/privacidad">Privacidad</Link>
      </div>
    </footer>
  );
}
