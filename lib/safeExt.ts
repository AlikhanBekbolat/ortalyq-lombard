import "server-only";

const ALLOWED = new Set(["jpg", "jpeg", "png", "webp", "gif", "heic"]);

/** Whitelists the file extension used to build a storage path/header, so a
 * stray non-ASCII or oversized filename can never end up somewhere HTTP
 * headers require plain ASCII. */
export function safeExt(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ?? "";
  return ALLOWED.has(ext) ? ext : "jpg";
}
