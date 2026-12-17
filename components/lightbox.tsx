"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Img } from "@/lib/types";
import { hidePlanLens, movePlanLens } from "./plan-lens";

export type Labels = { close: string; prev: string; next: string };

export function Lightbox({ images, at, setAt, title, labels }: { images: Img[]; at: number | null; setAt: (n: number | null) => void; title: string; labels: Labels }) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = at !== null;
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);

  const step = (n: number) => setAt(((at ?? 0) + n + images.length) % images.length);
  const image = at === null ? null : images[at];
  const button = (label: string, onClick: () => void): ReactNode => <button type="button" onClick={onClick}>{label}</button>;

  return (
    <dialog ref={ref} className="lb" aria-label={title} onClose={() => setAt(null)}
      onKeyDown={(e) => {
        if (images.length < 2) return;
        const forward = getComputedStyle(e.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") step(e.key === forward ? 1 : -1);
      }}>
      {image && (
        <div className="lb-in" onPointerMove={image.kind === "plan" ? movePlanLens : undefined} onPointerLeave={hidePlanLens}>
          <div className="lb-bar"><span>{title}</span>{button(labels.close, () => setAt(null))}</div>
          <img src={image.src} alt={title} className={image.kind === "plan" ? "plan" : undefined} />
          {image.kind === "plan" && <span key={image.src} className="lens" aria-hidden="true" style={{ backgroundImage: `url("${image.src}")` }} />}
          {images.length > 1 && (
            <div className="lb-bar">
              {button(labels.prev, () => step(-1))}
              <span aria-live="polite" dir="ltr">{at! + 1} / {images.length}</span>
              {button(labels.next, () => step(1))}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
