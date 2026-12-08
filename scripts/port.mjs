/** Shared by the production server and Vite; never silently bind a different port. */
export function readPort(fallback, env = process.env) {
  const raw = env.PORT ?? String(fallback);
  if (
    !/^\d+$/.test(raw) ||
    !Number.isInteger(Number(raw)) ||
    Number(raw) < 1 ||
    Number(raw) > 65535
  ) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }
  return Number(raw);
}
