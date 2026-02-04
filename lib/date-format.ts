import type { Locale } from '@/lib/i18n/translations';

/**
 * Parses an ISO date string (YYYY-MM-DD) as local date to avoid timezone shifts.
 * Returns null if invalid.
 */
function parseIsoDateLocal(iso: string): Date | null {
  const trimmed = iso.trim();
  if (!trimmed) return null;
  const parts = trimmed.split('-').map(Number);
  if (parts.length !== 3) return null;
  const [y, m, d] = parts;
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return date;
}

const INTL_LOCALE: Record<Locale, string> = {
  pt: 'pt-BR',
  en: 'en-US',
};

/**
 * Formats an ISO date string (YYYY-MM-DD) for display according to locale.
 * - pt: DD/MM/YYYY (e.g. 05/02/2028)
 * - en: MM/DD/YYYY (e.g. 02/05/2028)
 * Storage and API must remain ISO (YYYY-MM-DD).
 */
export function formatDateForDisplay(isoDateString: string, locale: Locale): string {
  const date = parseIsoDateLocal(isoDateString);
  if (!date) return '';
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}
