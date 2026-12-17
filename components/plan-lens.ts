import type { PointerEvent } from "react";

const ZOOM = 2.4;

export function movePlanLens(e: PointerEvent<HTMLElement>) {
  const view = e.currentTarget;
  const lens = view.querySelector<HTMLElement>(".lens");
  const image = view.querySelector("img");
  if (!lens || !image) return;
  lens.dataset.on = "false";
  if (e.pointerType !== "mouse" || !image.naturalWidth || !image.naturalHeight) return;

  const frame = image.getBoundingClientRect();
  const style = getComputedStyle(image);
  const left = parseFloat(style.paddingLeft);
  const right = parseFloat(style.paddingRight);
  const top = parseFloat(style.paddingTop);
  const bottom = parseFloat(style.paddingBottom);
  const width = frame.width - left - right;
  const height = frame.height - top - bottom;
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  const x = e.clientX - frame.left - left - (width - w) / 2;
  const y = e.clientY - frame.top - top - (height - h) / 2;
  if (x < 0 || y < 0 || x >= w || y >= h) return;

  const bounds = view.getBoundingClientRect();
  const radius = lens.offsetWidth / 2;
  lens.style.transform = `translate(${e.clientX - bounds.left - radius}px, ${e.clientY - bounds.top - radius}px)`;
  lens.style.backgroundSize = `${w * ZOOM}px ${h * ZOOM}px`;
  lens.style.backgroundPosition = `${radius - x * ZOOM}px ${radius - y * ZOOM}px`;
  lens.dataset.on = "true";
}

export function hidePlanLens(e: PointerEvent<HTMLElement>) {
  const lens = e.currentTarget.querySelector<HTMLElement>(".lens");
  if (lens) lens.dataset.on = "false";
}
