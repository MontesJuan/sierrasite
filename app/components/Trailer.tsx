"use client";
import Icon from "./Icon";
import { useState } from "react";
export default function Trailer({ en = false }: { en?: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="trailer-player">
      {playing ? (
        <video
          aria-label={en ? 'SIERRA — official trailer' : 'SIERRA — tráiler oficial'}
          src="/media/sierra-trailer-v10b-20261118.mp4"
          controls
          autoPlay
          playsInline
          preload="metadata"
          poster="/editorial/poster-horizontal-16x9.webp"
        >
          <a href="/media/sierra-trailer-v10b-20261118.mp4">{en ? 'Open the trailer' : 'Abrir el tráiler'}</a>
        </video>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={
            en
              ? "Play the official trailer"
              : "Reproducir el tráiler oficial"
          }
        >
          <img
            src="/editorial/poster-horizontal-16x9.webp"
            alt={en ? "SIERRA poster: Rosalía, Ladislao Reyes and Margarita over the sierra" : "Póster de SIERRA: Rosalía, Ladislao Reyes y Margarita sobre la sierra"}
            loading="lazy"
          />
          <span className="play-circle" aria-hidden="true">
            <Icon name="play" />
          </span>
          <span className="trailer-label">
            {en ? "Play trailer · 3:24" : "Reproducir tráiler · 3:24"}
          </span>
        </button>
      )}
    </div>
  );
}
