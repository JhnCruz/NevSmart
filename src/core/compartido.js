/**
 * Convierte lo que llega desde fuera (Compartir de Windows, el protocolo
 * web+nevsmart:// o una Acción de Windows) en el nombre de un alimento.
 */
const PROTOCOLO = 'web+nevsmart:';
const MAX = 60;

const limpiar = (t) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX);
const esUrl = (t) => /^[a-z][\w+.-]*:\/\//i.test(t.trim());

/** Primer renglón con contenido que no sea un enlace. */
function primerRenglon(texto) {
  return String(texto ?? '').split(/\r?\n/).map((r) => r.replace(/^[-*•\d.)\s]+/, '').trim()).find((r) => r && !esUrl(r)) ?? '';
}

/** Primer texto dentro del JSON de entidades de una Acción de Windows. */
function textoDeEntidades(valor) {
  if (typeof valor === 'string') return valor;
  if (Array.isArray(valor)) {
    for (const v of valor) { const t = textoDeEntidades(v); if (t) return t; }
    return '';
  }
  if (valor && typeof valor === 'object') {
    // shortcut: el formato exacto de las entidades no está documentado; se prefieren
    // claves de texto conocidas y se ignoran rutas/ids. Ajustar al probar con Windows.
    for (const k of ['Text', 'text', 'Value', 'value', 'Name', 'name']) {
      if (typeof valor[k] === 'string' && valor[k].trim()) return valor[k];
    }
    for (const [k, v] of Object.entries(valor)) {
      if (/kind|type|path|id|uri|url/i.test(k)) continue;
      const t = textoDeEntidades(v); if (t) return t;
    }
  }
  return '';
}

/** 'web+nevsmart://agregar/Leche' → 'Leche' */
export function nombreDesdeProtocolo(uri) {
  const s = String(uri ?? '');
  if (!s.toLowerCase().startsWith(PROTOCOLO)) return '';
  const resto = s.slice(PROTOCOLO.length).replace(/^\/+/, '');
  const [accion, ...partes] = resto.split('/');
  if (accion.toLowerCase() !== 'agregar') return '';
  try { return limpiar(decodeURIComponent(partes.join('/'))); } catch { return limpiar(partes.join('/')); }
}

/** @param {{title?: string, text?: string, url?: string}} datos */
export function nombreDesdeCompartido({ title, text, url } = {}) {
  const desdeUri = nombreDesdeProtocolo(url);
  if (desdeUri) return desdeUri;

  if (String(url ?? '').toLowerCase().startsWith(PROTOCOLO) && text) {
    try { return limpiar(textoDeEntidades(JSON.parse(text))); } catch { /* texto normal */ }
  }
  return limpiar(primerRenglon(text)) || limpiar(esUrl(title ?? '') ? '' : title);
}
