// Photos shown on the blocks. Put square images (about 256×256) in
// public/fun-things/faces/ and list them here, e.g. "/fun-things/faces/sam.jpg".
// Each new piece picks one at random. While this list is empty, blocks use the
// HSC tile design instead.
export const FACES: string[] = [];

let cache: HTMLImageElement[] | null = null;

/** Preloaded photo elements (browser only). */
export function faceImages(): HTMLImageElement[] {
  if (typeof window === "undefined") return [];
  cache ??= FACES.map((src) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    return img;
  });
  return cache;
}
