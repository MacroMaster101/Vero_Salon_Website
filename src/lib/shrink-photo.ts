// Makes a chosen photo small enough to send, in the browser. Phone photos are
// 4 to 12 MB, the host takes 4.5 MB at most, and the site never shows one wider
// than this. It also turns an iPhone HEIC photo into one every browser can show.
const MAX_SIDE = 2000;
const SMALL = 700 * 1024;
/** what the upload actions accept; keep below serverActions.bodySizeLimit in next.config.ts */
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const READY = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];

/** Under this many pixels a photo looks soft where the site shows it large. */
const SMALLEST_SIDE = 700;
export async function isSmallPhoto(file: File): Promise<boolean> {
  try {
    const photo = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const side = Math.min(photo.width, photo.height);
    photo.close();
    return side < SMALLEST_SIDE;
  } catch {
    return false; // the upload itself says what is wrong with it
  }
}

const toBlob = (c: HTMLCanvasElement, type: string) => new Promise<Blob | null>((done) => c.toBlob(done, type, 0.88));

export async function shrinkPhoto(file: File): Promise<File> {
  // a GIF would lose its movement
  if (file.type === 'image/gif' || (READY.includes(file.type) && file.size <= SMALL)) return file;
  try {
    const photo = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(photo.width, photo.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(photo.width * scale);
    canvas.height = Math.round(photo.height * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
    photo.close();
    let out = await toBlob(canvas, 'image/webp');
    // Safari cannot write WebP and answers with a (large) PNG
    if (out?.type !== 'image/webp') out = await toBlob(canvas, 'image/jpeg');
    if (!out || (READY.includes(file.type) && out.size >= file.size)) return file;
    return new File([out], out.type === 'image/webp' ? 'photo.webp' : 'photo.jpg', { type: out.type });
  } catch {
    return file; // not a photo this browser can read: the server says what is wrong
  }
}
