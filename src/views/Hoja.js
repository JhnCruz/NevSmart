import { esc } from '../core/dom.js';

/**
 * Hoja modal reutilizable sobre <dialog>.
 * abrir() devuelve una promesa con { accion, datos } o null si se cancela.
 */
export const Hoja = {
  abrir({ titulo, subtitulo = '', cuerpo = '', opciones = [], botones = [] }) {
    const dialogo = document.getElementById('hoja');
    const listaBotones = botones.length ? botones : [{ accion: 'cancelar', texto: 'Cerrar', estilo: 'contorno' }];
    dialogo.innerHTML = `
      <form method="dialog">
        <div class="cabecera">
          <h2 id="hoja-titulo">${esc(titulo)}</h2>
          ${subtitulo ? `<p class="secundario">${esc(subtitulo)}</p>` : ''}
        </div>
        ${cuerpo}
        ${opciones.length ? `<div class="opciones">${opciones.map((o) => `
          <button class="opcion" value="${esc(o.accion)}">
            <span>${esc(o.texto)}</span>
            ${o.detalle ? `<small>${esc(o.detalle)}</small>` : ''}
          </button>`).join('')}</div>` : ''}
        <div class="botones">
          ${listaBotones.map((b) => `<button class="boton ${esc(b.estilo ?? '')}" value="${esc(b.accion)}">${esc(b.texto)}</button>`).join('')}
        </div>
      </form>`;

    return new Promise((resolve) => {
      const form = dialogo.querySelector('form');
      dialogo.addEventListener('close', () => {
        const accion = dialogo.returnValue;
        resolve(!accion || accion === 'cancelar' ? null : { accion, datos: new FormData(form) });
      }, { once: true });
      dialogo.onclick = (e) => { if (e.target === dialogo) dialogo.close('cancelar'); };
      dialogo.returnValue = '';
      dialogo.showModal();
    });
  },

  async confirmar({ titulo, mensaje, textoAceptar = 'Aceptar', peligro = false }) {
    const r = await this.abrir({
      titulo,
      cuerpo: `<p>${esc(mensaje)}</p>`,
      botones: [
        { accion: 'cancelar', texto: 'Cancelar', estilo: 'contorno' },
        { accion: 'aceptar', texto: textoAceptar, estilo: peligro ? 'peligro' : '' },
      ],
    });
    return r?.accion === 'aceptar';
  },
};
