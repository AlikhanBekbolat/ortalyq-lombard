/**
 * Supabase URL/keys end up verbatim in HTTP header values (Authorization,
 * apikey). A stray non-ASCII character picked up when copy-pasting the value
 * into Vercel's env var UI (smart quotes, a bullet from a formatted list,
 * a trailing character) makes every request using it fail deep inside
 * fetch/undici with an opaque "Cannot convert argument to a ByteString"
 * error that gives no hint which value or header caused it. Catch it here
 * instead, with the exact offending character and position named.
 */
export function assertAsciiEnv(name: string, rawValue: string): string {
  const value = rawValue.trim();
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code > 127) {
      throw new Error(
        `Переменная окружения ${name} содержит недопустимый символ на позиции ${i} ` +
          `(код U+${code.toString(16).toUpperCase().padStart(4, "0")}, "${value[i]}"). ` +
          `Похоже, значение было скопировано в Vercel с лишним символом. ` +
          `Откройте Project Settings → Environment Variables в Vercel, удалите текущее значение ` +
          `${name} и вставьте его заново напрямую из Supabase (Settings → API).`
      );
    }
  }
  return value;
}
