const MAX_DIMENSION = 1568;
const JPEG_QUALITY = 0.82;

export interface CompressedImage {
  data: string; // base64, no data: prefix
  mediaType: "image/jpeg";
}

/**
 * Downscale a photo to at most 1568px on the long edge and re-encode as JPEG,
 * so the base64 payload stays small and within Claude's optimal image size.
 */
export async function compressImage(file: File): Promise<CompressedImage> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  return { data: dataUrl.split(",")[1], mediaType: "image/jpeg" };
}
