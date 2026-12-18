import type { Metadata } from "next";
import Link from "next/link";
import Icon from "../components/Icon";
import Trailer, { TRAILER_SRC } from "../components/Trailer";
import { Contact } from "../site";

// Página sin enlazar: no va al menú ni al sitemap; se comparte por enlace.
export const metadata: Metadata = {
  title: "Pack de distribución · SIERRA",
  description:
    "La película, el tráiler y las propuestas para salas de cine y escuelas.",
  robots: { index: false, follow: false },
};

// Copia de revisión vigente (NV v13). Al cambiar de corte, se reemplaza el archivo en este mismo enlace.
const PELICULA =
  "https://drive.google.com/file/d/1oKwER_O2wyl2GiC53wUeUbgapmD0nRAT/view";
const AVANCE_LARGO = "/media/sierra-trailer-v21-20261128.mp4";

const cines: [string, string][] = [
  [
    "01 · Antes de la película",
    "Coordinar con docentes una aproximación al territorio, a la poesía de Ladislao Reyes Chávez y a la pregunta por la memoria de una comunidad. Las actividades y los materiales se eligen según el curso y sus objetivos.",
  ],
  [
    "02 · La experiencia en sala",
    "Una función escolar de SIERRA en pantalla grande. La escucha compartida como punto de encuentro entre estudiantes, docentes y el universo de la película.",
  ],
  [
    "03 · Después de la función",
    "Una conversación con el director, sujeta a disponibilidad, y actividades de lectura, escritura y reflexión audiovisual para retomar en clase. La modalidad se diseña junto con cada institución.",
  ],
];
const acordar = [
  "Disponibilidad de sala, fechas, horarios y capacidad.",
  "Modalidad comercial, precio, reservas, docentes acompañantes y cancelaciones.",
  "Convocatoria a escuelas, comunicación, transporte y accesibilidad.",
  "Duración total de la actividad y participación del equipo.",
  "Requisitos técnicos, prueba de proyección y copia autorizada.",
];
const escuelas: [string, string][] = [
  [
    "01 · Mapa y recorrido · 40 min",
    "Ubicar San Juan, Valle Fértil y las Sierras de Elizondo en un mapa. Dibujar el recorrido de casa a la escuela y conversar sobre otros modos de llegar. Anticipar desde una imagen: ¿cómo imaginamos esa escuela y qué podría guardar un cuaderno?",
  ],
  [
    "02 · Mirar y conversar · 40 a 50 min",
    "Trabajar con 20 a 30 minutos de fragmentos seleccionados sobre recorridos, escuela y cuadernos. Observar qué hacen los chicos, qué enseñan los maestros y qué necesita Reyes para compartir sus poemas.",
  ],
  [
    "03 · Cuaderno comunitario · 40 a 80 min",
    "Escribir un poema o un relato sobre un lugar, un oficio o un recuerdo. Leerlo con un compañero y revisar su claridad. Reunir las producciones en un cuaderno de papel o digital. Los relatos familiares se incorporan de manera voluntaria y con autorización.",
  ],
  [
    "04 · Compartir y reflexionar · 40 min",
    "Presentar el cuaderno en el aula o en una muestra escolar. Preguntar qué hizo posible el encuentro entre el poeta y la escuela, qué barreras encontramos y cómo podríamos ayudar a superarlas.",
  ],
];

function Steps({ items }: { items: [string, string][] }) {
  return (
    <>
      {items.map(([title, text]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
    </>
  );
}

export default function PackPage() {
  return (
    <div className="page-wrap section">
      <h1>
        SIERRA.
        <br />
        <em>Pack de distribución.</em>
      </h1>
      <p className="page-lead">
        En las Sierras de Elizondo, un puestero y poeta confía sus cuadernos a
        una escuela rural. Mientras sus palabras buscan convertirse en libro,
        la apertura de un camino transforma la vida de la comunidad.
      </p>
      <div className="press-layout press-afiche">
        <img
          src="/prensa/SIERRA-Afiche-v09.jpg"
          alt="Afiche oficial de SIERRA: Ladislao Reyes, Rosalía y Margarita sobre la sierra"
          width="2400"
          height="3600"
        />
        <div>
          <h2>Todo, en un solo lugar.</h2>
          <p>
            La película completa, el tráiler, las propuestas para salas y
            escuelas y los materiales de prensa.
          </p>
          <ul className="download-list">
            <li>
              <a href={PELICULA} target="_blank" rel="noreferrer">
                Ver la película · copia de revisión · 75 min{" "}
                <span>
                  <Icon name="arrow" />
                </span>
              </a>
            </li>
            <li>
              <a href="#trailer">
                Tráiler oficial · 2:30{" "}
                <span>
                  <Icon name="play" />
                </span>
              </a>
            </li>
            <li>
              <a href="#cines">
                Propuesta para salas de cine{" "}
                <span>
                  <Icon name="arrow" />
                </span>
              </a>
            </li>
            <li>
              <a href="#escuelas">
                Propuesta para escuelas{" "}
                <span>
                  <Icon name="arrow" />
                </span>
              </a>
            </li>
            <li>
              <a href="#materiales">
                Dossier, afiche e imágenes{" "}
                <span>
                  <Icon name="download" />
                </span>
              </a>
            </li>
          </ul>
          <p className="editorial-note">
            La película es una copia de revisión para evaluar; no es el
            material de exhibición. El enlace es para quien recibe este pack.
          </p>
        </div>
      </div>

      <section className="pack-block" id="trailer">
        <h2>Tráiler.</h2>
        <Trailer />
      </section>

      <section className="pack-block" id="cines">
        <h2>
          Para salas de cine.
          <br />
          <em>Una función que continúa en el aula.</em>
        </h2>
        <p>
          Una experiencia compartida de película, poesía, territorio y juego:
          funciones escolares de SIERRA en sala, con trabajo previo y posterior
          en la escuela. Proponemos empezar con un piloto en San Juan y evaluar
          juntos su extensión a otras salas y provincias.
        </p>
        <div className="pack-steps">
          <Steps items={cines} />
          <div>
            <h3>Puntos para acordar</h3>
            <ul>
              {acordar.map((punto) => (
                <li key={punto}>{punto}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="pack-note">
          Visionado y preparación técnica: la copia de este pack es de
          revisión. El DCP de la última versión todavía no está preparado; su
          realización, las especificaciones, la duración final y la prueba en
          sala se coordinan antes de programar. La propuesta no fija fechas ni
          compromisos comerciales.
        </p>
      </section>

      <section className="pack-block" id="escuelas">
        <h2>
          Para escuelas.
          <br />
          <em>La escuela como creadora de cultura.</em>
        </h2>
        <p>
          SIERRA invita a trabajar la relación entre territorio, palabra y
          memoria. La participación de alumnos y docentes en la transcripción
          de los poemas de Reyes permite reconocer a la escuela no sólo como
          lugar de aprendizaje, sino también como creadora y transmisora de
          cultura.
        </p>
        <p>
          La prioridad es cuarto grado de primaria; el nivel y la selección de
          materiales se acuerdan con docentes e instituciones. Hay cruces con
          Lengua, Ciencias Sociales, Formación Ética y Ciudadana y Educación
          Artística. ¿Cómo se aprende, se escribe y se publica en un territorio
          con grandes distancias? ¿Qué cambia en una comunidad cuando se abre
          un camino?
        </p>
        <div className="pack-steps">
          <Steps items={escuelas} />
        </div>
        <p className="pack-note">
          En el aula acompañan <a href="/jugar">el videojuego Sierra · El
          camino de las palabras</a> y <Link href="/tienda">los libros de
          Ladislao Reyes Chávez</Link>, Trovador Vallisto y Antología Poética.
          Cuidado y revisión previa: el guion incluye una secuencia de faena
          animal; hace falta una revisión docente y una selección adecuada al
          grupo. Las actividades son una propuesta para revisión conjunta, con
          referencia a los NAP de Segundo Ciclo y los diseños curriculares de
          San Juan; no se presentan como programa aprobado.
        </p>
      </section>

      <section className="pack-block" id="materiales">
        <h2>Materiales.</h2>
        <ul className="download-list">
          <li>
            <a download href="/prensa/SIERRA-Propuesta-Cine-y-Escuelas-v01.pdf">
              Propuesta educativa para salas · PDF{" "}
              <span>
                <Icon name="download" />
              </span>
            </a>
          </li>
          <li>
            <a download href="/prensa/SIERRA-Dossier-16x9-v006.pdf">
              Dossier de prensa · PDF{" "}
              <span>
                <Icon name="download" />
              </span>
            </a>
          </li>
          <li>
            <a download href="/prensa/SIERRA-Afiche-v09.jpg">
              Afiche oficial · JPG{" "}
              <span>
                <Icon name="download" />
              </span>
            </a>
          </li>
          <li>
            <a download href={TRAILER_SRC}>
              Tráiler oficial · 2:30 · MP4{" "}
              <span>
                <Icon name="download" />
              </span>
            </a>
          </li>
          <li>
            <a download href={AVANCE_LARGO}>
              Avance largo · 4:15 · MP4{" "}
              <span>
                <Icon name="download" />
              </span>
            </a>
          </li>
          <li>
            <Link href="/galeria">
              Selección de imágenes{" "}
              <span>
                <Icon name="arrow" />
              </span>
            </Link>
          </li>
          <li>
            <a href="/jugar">
              Videojuego · El camino de las palabras{" "}
              <span>
                <Icon name="arrow" />
              </span>
            </a>
          </li>
          <li>
            <Link href="/tienda">
              Libros y publicaciones{" "}
              <span>
                <Icon name="arrow" />
              </span>
            </Link>
          </li>
          <li>
            <Link href="/equipo">
              Equipo y créditos{" "}
              <span>
                <Icon name="arrow" />
              </span>
            </Link>
          </li>
        </ul>
      </section>

      <Contact />
    </div>
  );
}
