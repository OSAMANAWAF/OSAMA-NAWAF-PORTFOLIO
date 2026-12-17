"use client";

import { useEffect, useState } from "react";
import type { Img } from "@/lib/types";
import { Frame } from "./frame";

type Slide = { id: string; href: string; title: string; images: Img[] };

export function Hero({ slides, labels }: { slides: Slide[]; labels: { open: string; pause: string; play: string } }) {
  const [n, setN] = useState(0);
  const [play, setPlay] = useState(true);
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlay(false); }, []);
  useEffect(() => {
    if (!play || slides.length < 2) return;
    const t = setTimeout(() => setN((n + 1) % slides.length), 6000);
    return () => clearTimeout(t);
  }, [n, play, slides.length]);
  return (
    <div className="stage">
      {slides.map((s, k) => (
        <a key={s.id} href={s.href} className="slide" data-on={k === n} inert={k !== n} aria-label={`${labels.open}: ${s.title}`}><Frame images={s.images} eager={k === 0} /></a>
      ))}
      <div className="dock">
        {slides.map((s, k) => <button key={s.id} type="button" aria-pressed={k === n} onClick={() => setN(k)}>{s.title}</button>)}
        {slides.length > 1 && (
          <button type="button" className="pp" data-play={play} data-pause-label={labels.pause} data-play-label={labels.play} aria-label={play ? labels.pause : labels.play} onClick={() => setPlay(!play)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path className="i-pause" d="M4 3h3v10H4zM9 3h3v10H9z" /><path className="i-play" d="M5 3l8 5-8 5z" /></svg>
          </button>
        )}
      </div>
    </div>
  );
}
