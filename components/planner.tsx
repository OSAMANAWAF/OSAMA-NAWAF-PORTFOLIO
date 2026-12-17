"use client";

import { useState } from "react";
import type { Img, Lang } from "@/lib/types";
import { Lightbox, type Labels } from "./lightbox";
import { hidePlanLens, movePlanLens } from "./plan-lens";

export function Planner({ plans, heading, zoom, lang, labels, fallback }: { plans: Img[]; heading: string; zoom: string; lang: Lang; labels: Labels; fallback: string }) {
  const [n, setN] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  const name = (i: Img, k: number) => i.label[lang] || `${fallback} ${k + 1}`;
  return (
    <div className="planner">
      <div className="planner-bar">
        <p>{heading}</p>
        {plans.map((p, k) => <button key={p.src} type="button" aria-pressed={k === n} onClick={() => setN(k)}>{name(p, k)}</button>)}
      </div>
      <button type="button" className="planner-view" aria-label={`${zoom}: ${name(plans[n], n)}`} onClick={() => setAt(n)} onPointerMove={movePlanLens} onPointerLeave={hidePlanLens}>
        <img key={plans[n].src} src={plans[n].src} width={plans[n].w} height={plans[n].h} alt="" />
        <span key={plans[n].src} className="lens" aria-hidden="true" style={{ backgroundImage: `url("${plans[n].src}")` }} />
      </button>
      <Lightbox images={plans} at={at} setAt={setAt} title={at === null ? heading : name(plans[at], at)} labels={labels} />
    </div>
  );
}
