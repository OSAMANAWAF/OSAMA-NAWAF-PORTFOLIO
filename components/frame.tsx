import type { Img } from "@/lib/types";

/** The images that fill a wide frame without harsh cropping: one landscape, or portraits side by side. */
export function pick(images: Img[], wide: number): Img[] {
  const shots = images.filter((i) => i.kind === "render");
  const from = shots.length ? shots : images;
  if (wide === 1) return from.slice(0, 1);
  const landscape = from.find((i) => i.w > i.h);
  return landscape ? [landscape] : from.slice(0, wide);
}

export function Frame({ images, eager }: { images: Img[]; eager?: boolean }) {
  return (
    <span className="frame">
      {images.map((i) => <img key={i.src} src={i.src} width={i.w} height={i.h} alt="" loading={eager ? "eager" : "lazy"} />)}
    </span>
  );
}

/** Everything a card can flip through on hover, starting with what it already shows. */
export function groups(shots: Img[], wide: number): Img[][] {
  if (wide === 1) return shots.slice(0, 5).map((i) => [i]);
  const portraits = shots.filter((i) => i.w <= i.h);
  const out = shots.filter((i) => i.w > i.h).map((i) => [i]);
  for (let k = 0; k + wide <= portraits.length; k += wide) out.push(portraits.slice(k, k + wide));
  return out.slice(0, 5);
}
