"use client";

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.82;

/** Original filenames can carry characters (emoji, "•", non-Latin scripts from
 * messaging-app exports, etc.) that later blow up as an invalid HTTP header
 * value ("Cannot convert argument to a ByteString..."). Never forward the
 * original name - always hand the file a fresh, plain-ASCII one. */
function safeName(index: number, ext: string): string {
  return `photo-${Date.now()}-${index}.${ext}`;
}

/** Downscales/re-encodes an image client-side so it comfortably fits inside
 * a Server Action's request body limit, regardless of the original photo size. */
export async function compressImage(file: File, index: number): Promise<File> {
  if (!file.type.startsWith("image/")) {
    return new File([file], safeName(index, "bin"), { type: file.type });
  }

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    return new File([file], safeName(index, "jpg"), { type: file.type || "image/jpeg" });
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new File([file], safeName(index, "jpg"), { type: file.type || "image/jpeg" });
  }
  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY)
  );

  const finalBlob = blob && blob.size < file.size ? blob : file;
  return new File([finalBlob], safeName(index, "jpg"), { type: "image/jpeg" });
}

export async function compressImages(files: File[]): Promise<File[]> {
  return Promise.all(files.map((file, i) => compressImage(file, i)));
}
