"use client";
import { del, get, set } from "idb-keyval";
import { useEffect, useState } from "react";
import { uid } from "./id";

const PREFIX = "img:";
const urlCache = new Map<string, string>();

/** Downscale + JPEG-compress an image file in the browser. */
export async function compressImage(file: Blob, maxSide = 1400, quality = 0.82): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale), h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not compress image"))), "image/jpeg", quality),
  );
}

/** Store an image in IndexedDB; returns its key. */
export async function saveImage(file: Blob, maxSide?: number): Promise<string> {
  const key = uid("img");
  const blob = file.type === "image/svg+xml" ? file : await compressImage(file, maxSide);
  await set(PREFIX + key, blob);
  return key;
}

export async function loadImageURL(key: string): Promise<string | undefined> {
  if (urlCache.has(key)) return urlCache.get(key);
  const blob = await get<Blob>(PREFIX + key);
  if (!blob) return undefined;
  const url = URL.createObjectURL(blob);
  urlCache.set(key, url);
  return url;
}

export async function deleteImage(key: string) {
  const url = urlCache.get(key);
  if (url) URL.revokeObjectURL(url);
  urlCache.delete(key);
  await del(PREFIX + key);
}

export function useImageURL(key: string | undefined): string | undefined {
  const [url, setUrl] = useState<string | undefined>(key ? urlCache.get(key) : undefined);
  useEffect(() => {
    let alive = true;
    if (!key) { setUrl(undefined); return; }
    loadImageURL(key).then((u) => alive && setUrl(u));
    return () => { alive = false; };
  }, [key]);
  return url;
}
