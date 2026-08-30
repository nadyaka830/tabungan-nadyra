/**
 * Formats a number to IDR string representation, e.g. Rp6.750.000
 */
export function formatIDR(amount: number): string {
  const rounded = Math.round(amount || 0);
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(rounded);
  return `Rp${formatted}`;
}

/**
 * Returns formatted date string in Asia/Jakarta timezone, e.g. "31 Agu 2026, 20:10 WIB"
 */
export function formatJakartaDate(dateInput: string | Date = new Date()): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

/**
 * Short date format, e.g. "31 Agu 2026"
 */
export function formatJakartaDateShort(dateInput: string | Date = new Date()): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}
