import "server-only";
import { randomUUID } from "node:crypto";
import { copyFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import seed from "@/content/seed.json";
import { contentSchema, type Content } from "./types";

/*
 * Two storage backends:
 *  - files on disk (default): everything lives in DATA_DIR, so back that folder up.
 *  - Vercel Blob: used when BLOB_READ_WRITE_TOKEN is set, because Vercel's disk is read-only.
 */
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || "data");
const FILE = path.join(DATA_DIR, "content.json");
export const UPLOADS = path.join(DATA_DIR, "uploads");
const initialContent = contentSchema.parse(seed);

export class ConflictError extends Error {}

async function load(): Promise<Content> {
  if (useBlob) {
    const { list } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: "content/" });
    if (!blobs.length) return initialContent;
    const latest = blobs.sort((a, b) => b.pathname.localeCompare(a.pathname))[0];
    const res = await fetch(latest.url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Content could not be read (${res.status})`);
    return contentSchema.parse(await res.json());
  }
  let raw: string;
  try {
    raw = await readFile(FILE, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return initialContent;
    throw e;
  }
  return contentSchema.parse(JSON.parse(raw));
}

export const getContent = cache(load);

let queue: Promise<unknown> = Promise.resolve();

/** Saves and returns the new revision. Refuses if someone else saved first. */
export function saveContent(next: Content): Promise<number> {
  const run = async () => {
    const current = await load();
    if (current.rev !== next.rev) throw new ConflictError();
    const rev = current.rev + 1;
    const body = JSON.stringify({ ...next, rev }, null, 2);
    if (useBlob) {
      const { put, list, del } = await import("@vercel/blob");
      await put(`content/${String(rev).padStart(8, "0")}.json`, body, { access: "public", addRandomSuffix: true, contentType: "application/json" });
      const { blobs } = await list({ prefix: "content/" });
      const old = blobs.sort((a, b) => b.pathname.localeCompare(a.pathname)).slice(10);
      if (old.length) await del(old.map((b) => b.url));
    } else {
      await mkdir(DATA_DIR, { recursive: true });
      await copyFile(FILE, path.join(DATA_DIR, "content.backup.json")).catch(() => {});
      const tmp = `${FILE}.${randomUUID()}.tmp`;
      await writeFile(tmp, body);
      await rename(tmp, FILE);
    }
    return rev;
  };
  const result = queue.then(run, run);
  queue = result.catch(() => {});
  return result;
}

export async function saveImage(webp: Buffer): Promise<string> {
  const name = `${randomUUID()}.webp`;
  if (useBlob) {
    const { put } = await import("@vercel/blob");
    return (await put(`uploads/${name}`, webp, { access: "public", contentType: "image/webp" })).url;
  }
  await mkdir(UPLOADS, { recursive: true });
  await writeFile(path.join(UPLOADS, name), webp);
  return `/media/${name}`;
}
