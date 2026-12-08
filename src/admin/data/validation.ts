export function safeContentUrl(value: string): boolean {
  if (!value) return true;
  if (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !/[\\\\\s]/.test(value)
  )
    return true;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch {
    return false;
  }
}
export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return (
    !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
  );
}
export function fiscalYear(date: string): string {
  if (!validDate(date)) return "Unknown fiscal year";
  const [year, month] = date.split("-").map(Number);
  const start = month >= 7 ? year : year - 1;
  return `${start}–${start + 1}`;
}
export function displayDate(date: string): string {
  return validDate(date)
    ? new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : date;
}
export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}
export function validatePdf(
  file: Pick<File, "name" | "type" | "size">,
): string | null {
  if (
    !file.name.toLowerCase().endsWith(".pdf") ||
    (file.type && file.type !== "application/pdf")
  )
    return `${file.name}: select a PDF document.`;
  if (file.size === 0) return `${file.name}: this file is empty.`;
  if (file.size > 50 * 1024 * 1024)
    return `${file.name}: exceeds the proposed 50 MB per-file limit.`;
  return null;
}
