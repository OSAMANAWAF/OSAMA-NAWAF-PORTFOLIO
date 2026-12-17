"use client";

import { useState } from "react";
import type { Img } from "@/lib/types";
import { Frame } from "./frame";

/** Moving the mouse across a project flips through its images. Extra images load on first hover only. */
export function Scrub({ first, sets }: { first: Img[]; sets: Img[][] }) {
  const [woken, wake] = useState(false);
  const [n, setN] = useState(0);
  const many = sets.length > 1;
  return (
    <span className="scrub" data-sets={many ? JSON.stringify(sets.map((s) => s.map((i) => i.src))) : undefined}
      onPointerEnter={(e) => many && e.pointerType === "mouse" && wake(true)}
      onPointerMove={(e) => {
        if (!many || e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        let x = (e.clientX - box.left) / box.width;
        if (getComputedStyle(e.currentTarget).direction === "rtl") x = 1 - x;
        setN(Math.min(sets.length - 1, Math.max(0, Math.floor(x * sets.length))));
      }}
      onPointerLeave={() => setN(0)}>
      <Frame images={first} />
      {woken && sets.slice(1).map((s, k) => <span key={k} className="layer" data-on={n === k + 1}><Frame images={s} eager /></span>)}
      {many && <span className="ticks">{sets.map((_, k) => <i key={k} data-on={n === k} />)}</span>}
    </span>
  );
}
