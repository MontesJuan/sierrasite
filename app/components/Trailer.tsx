"use client";
import Icon from "./Icon";
import { useEffect, useRef, useState } from "react";

export const TRAILER_SRC = "/media/sierra-trailer-v36-20261218.mp4";
const PLACA = "/editorial/trailer-v36-placa.webp";

// El video está siempre montado: play() corre dentro del clic, así el navegador deja sonar el tráiler.
export default function Trailer({ en = false }: { en?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const play = () => {
    setPlaying(true);
    video.current?.play().catch(() => {});
  };
  useEffect(() => {
    const onCall = () => {
      video.current
        ?.closest(".trailer-player")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      play();
    };
    window.addEventListener("sierra:trailer", onCall);
    return () => window.removeEventListener("sierra:trailer", onCall);
  }, []);
  return (
    <div className={"trailer-player" + (playing ? " is-playing" : "")}>
      <video
        ref={video}
        aria-label={en ? "SIERRA — official trailer" : "SIERRA — tráiler oficial"}
        src={TRAILER_SRC}
        controls={playing}
        playsInline
        preload="none"
        poster={PLACA}
        onEnded={() => setPlaying(false)}
      >
        <track
          kind="subtitles"
          src="/media/sierra-trailer-v36.es.vtt"
          srcLang="es"
          label="Español"
        />
        <a href={TRAILER_SRC}>{en ? "Open the trailer" : "Abrir el tráiler"}</a>
      </video>
      {!playing && (
        <button
          type="button"
          onClick={play}
          aria-label={en ? "Play the official trailer" : "Reproducir el tráiler oficial"}
        >
          <span className="play-circle" aria-hidden="true">
            <Icon name="play" />
          </span>
          <span className="trailer-label">
            {en ? "Official trailer · 2:30" : "Tráiler oficial · 2:30"}
          </span>
        </button>
      )}
    </div>
  );
}
