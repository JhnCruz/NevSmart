/**
 * Utilidades de fechas. Todas las fechas de negocio se guardan como
 * cadenas ISO locales 'YYYY-MM-DD' para evitar problemas de zona horaria.
 */

const MS_DIA = 24 * 60 * 60 * 1000;

/** Convierte un Date a 'YYYY-MM-DD' en hora local. */
export function aISO(fecha) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Convierte 'YYYY-MM-DD' a Date (medianoche local). */
export function desdeISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function hoyISO() {
  return aISO(new Date());
}

/** Suma días (puede ser negativo) a una fecha ISO. */
export function sumarDias(iso, dias) {
  const f = desdeISO(iso);
  f.setDate(f.getDate() + Math.round(dias));
  return aISO(f);
}

/** Días enteros desde `desde` hasta `hasta` (hasta - desde). */
export function diferenciaDias(desde, hasta) {
  return Math.round((desdeISO(hasta) - desdeISO(desde)) / MS_DIA);
}

const FORMATO_CORTO = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' });
const FORMATO_LARGO = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });

export function formatoCorto(iso) {
  return FORMATO_CORTO.format(desdeISO(iso));
}

export function formatoLargo(iso) {
  return FORMATO_LARGO.format(desdeISO(iso));
}

/** Texto humano para los días restantes. */
export function textoDiasRestantes(dias) {
  if (dias < -1) return `venció hace ${-dias} días`;
  if (dias === -1) return 'venció ayer';
  if (dias === 0) return 'vence hoy';
  if (dias === 1) return 'vence mañana';
  if (dias < 14) return `quedan ${dias} días`;
  if (dias < 60) return `quedan ${Math.round(dias / 7)} semanas`;
  return `quedan ${Math.round(dias / 30)} meses`;
}
