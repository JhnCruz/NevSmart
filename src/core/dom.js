/** Utilidades de DOM compartidas por las vistas. */

/** Escapa texto para insertarlo de forma segura en plantillas HTML. */
export function esc(valor) {
  return String(valor ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export { normalizar } from './texto.js';

let temporizadorToast;

/** Muestra un aviso breve en pantalla. */
export function toast(mensaje, accion) {
  const el = document.getElementById('toast');
  el.innerHTML = `<span>${esc(mensaje)}</span>`;
  if (accion) {
    const btn = document.createElement('button');
    btn.textContent = accion.texto;
    btn.addEventListener('click', () => { accion.fn(); el.classList.remove('visible'); });
    el.appendChild(btn);
  }
  el.classList.add('visible');
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => el.classList.remove('visible'), accion ? 6000 : 3000);
}
