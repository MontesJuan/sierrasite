"use client";
import Icon from "./Icon";
import { useRef, useState } from "react";
export default function Gallery({
  photos,
  en = false,
}: {
  photos: string[][];
  en?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const n = photos.length;
  const ir = (k: number) => setI((k + n) % n);
  const [file, alt] = photos[i];
  return (
    <>
      <div className="gallery">
        {photos.map(([file, alt], k) => (
          <figure key={file} data-reveal style={{ transitionDelay: (k % 2) * 0.14 + "s" }}>
            <button
              onClick={() => {
                setI(k);
                ref.current?.showModal();
              }}
              aria-label={`${en ? "Enlarge" : "Ampliar"}: ${alt}`}
            >
              <img
                src={"/editorial/" + file + ".webp"}
                alt={alt}
                loading="lazy"
                width="1600"
                height="900"
              />
              <span aria-hidden="true">
                <Icon name="arrow" />
              </span>
            </button>
            <figcaption>{alt}</figcaption>
          </figure>
        ))}
      </div>
      <dialog
        className="lightbox"
        ref={ref}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") ir(i + 1);
          if (e.key === "ArrowLeft") ir(i - 1);
        }}
      >
        <button
          autoFocus
          className="close"
          onClick={() => ref.current?.close()}
          aria-label={en ? "Close image" : "Cerrar imagen"}
        >
          <Icon name="close" />
        </button>
        <img key={file} src={"/editorial/" + file + ".webp"} alt={alt} />
        <div className="lightbox-pie">
          <button className="text-button" onClick={() => ir(i - 1)}>← {en ? "Previous" : "Anterior"}</button>
          <p aria-live="polite">
            <span>{i + 1} / {n}</span> {alt}
          </p>
          <button className="text-button" onClick={() => ir(i + 1)}>{en ? "Next" : "Siguiente"} →</button>
        </div>
        <a download href={"/editorial/" + file + ".webp"}>
          {en ? "Download image" : "Descargar imagen"} <Icon name="download" />
        </a>
      </dialog>
    </>
  );
}
