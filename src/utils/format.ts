const UNITS = ['bytes', 'KB', 'MB', 'GB', 'TB'];

/** Separa número e unidade. Usa base 1000, como a tela de armazenamento do Android. */
export function splitBytes(bytes: number): { value: string; unit: string } {
  let value = Math.max(0, bytes);
  let unit = 0;
  // 999,95 já arredondaria para "1000,0", então sobe de unidade antes.
  while (value >= (unit === 0 ? 1000 : 999.95) && unit < UNITS.length - 1) {
    value /= 1000;
    unit += 1;
  }
  const digits = unit === 0 || value >= 100 ? 0 : 1;
  const text = value.toFixed(digits).replace(/\.0$/, '').replace('.', ',');
  return { value: text, unit: UNITS[unit] };
}

export function formatBytes(bytes: number): string {
  const { value, unit } = splitBytes(bytes);
  return `${value} ${unit}`;
}

/** 12345 -> "12.345". */
export function formatCount(count: number): string {
  return String(count).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function plural(count: number, one: string, many: string): string {
  return `${formatCount(count)} ${count === 1 ? one : many}`;
}

/** Duração como "0,8 s", "42 s" ou "3 min 5 s". */
export function formatDuration(ms: number): string {
  if (ms < 10000) return `${(ms / 1000).toFixed(1).replace('.', ',')} s`;
  const seconds = Math.round(ms / 1000);
  return seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
}

/** Data do arquivo como "24/12/2026". */
export function formatDate(time: number): string {
  const date = new Date(time);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(date.getDate())}/${two(date.getMonth() + 1)}/${date.getFullYear()}`;
}
