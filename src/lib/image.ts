const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_INPUT_BYTES = 5 * 1024 * 1024;
const OUTPUT_SIZE = 160;

export class ImageProcessingError extends Error {}

/**
 * Center-crops and downsizes an avatar to a small JPEG data URL (~10–20 KB) so it fits
 * comfortably in localStorage. A real backend would upload the original to object storage.
 */
export async function fileToAvatarDataUrl(file: File): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type)) throw new ImageProcessingError("Use a PNG, JPG, WebP or GIF image.");
  if (file.size > MAX_INPUT_BYTES) throw new ImageProcessingError("Image must be 5 MB or smaller.");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ImageProcessingError("That image couldn’t be read. Try a different file.");
  }

  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageProcessingError("Your browser couldn’t process the image.");
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.86);
}
