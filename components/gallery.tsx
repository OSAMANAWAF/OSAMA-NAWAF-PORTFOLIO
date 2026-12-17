"use client";

import { useState, type CSSProperties } from "react";
import { PROJECT_PLANS_ID } from "@/lib/i18n";
import type { Img, Lang } from "@/lib/types";
import { Lightbox, type Labels } from "./lightbox";

export function Gallery({ images, title, lang, labels, plansTitle, imageWord }: { images: Img[]; title: string; lang: Lang; labels: Labels; plansTitle: string; imageWord: string }) {
  const [active, setActive] = useState<{ kind: Img["kind"]; index: number } | null>(null);
  const renders = images.filter((i) => i.kind === "render");
  const plans = images.filter((i) => i.kind === "plan");
  const all = [...renders, ...plans];
  const alt = (i: Img) => `${title}, ${i.label[lang] || `${imageWord} ${all.indexOf(i) + 1}`}`;
  return (
    <>
      {renders.length > 0 && <div className="gal">
        {renders.map((i, n) => (
          <button key={i.src} type="button" style={{ "--r-w": i.w / i.h } as CSSProperties} onClick={() => setActive({ kind: "render", index: n })}>
            <img src={i.src} width={i.w} height={i.h} alt={alt(i)} loading={n < 3 ? "eager" : "lazy"} />
          </button>
        ))}
      </div>}
      {plans.length > 0 && (
        <section className="plans" id={PROJECT_PLANS_ID}>
          <h2>{plansTitle}</h2>
          <div className="plans-grid">
            {plans.map((i, n) => (
              <figure key={i.src}>
                <button type="button" onClick={() => setActive({ kind: "plan", index: n })}><img src={i.src} width={i.w} height={i.h} alt={alt(i)} loading="lazy" /></button>
                {i.label[lang] && <figcaption>{i.label[lang]}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}
      <Lightbox images={active?.kind === "plan" ? plans : renders} at={active?.index ?? null}
        setAt={(index) => setActive(index === null || !active ? null : { ...active, index })} title={title} labels={labels} />
    </>
  );
}
