import { View } from './View.js';
import { esc } from '../core/dom.js';

export class RecetaDetalleView extends View {
  montar(raiz, manejadores) {
    super.montar(raiz, manejadores);
    this.delegar('click', '[data-accion="cocinar"]', () => manejadores.alCocinar());
    this.delegar('click', '[data-accion="compartir"]', () => manejadores.alCompartir());
    return this;
  }

  /**
   * @param {object} m { receta, ingredientes: [{ nombre, cantidad, opcional, tiene, nivel, dias }], basicos, puedeCocinar }
   */
  render(m) {
    if (!m) {
      this.pintar('<a class="volver" href="#/recetas">Volver a recetas</a><p class="secundario">Esa receta no existe.</p>');
      return;
    }
    const r = m.receta;
    const porciones = r.porciones === 1 ? '1 porción' : `${r.porciones} porciones`;
    this.pintar(`
      <article class="receta-detalle">
        <a class="volver" href="#/recetas">Volver a recetas</a>
        <header class="portada">
          <h1>${esc(r.nombre)}</h1>
          <p class="meta">${r.tiempo} minutos, ${porciones}, dificultad ${esc(r.dificultad)}.</p>
          ${'share' in navigator ? '<button class="boton contorno compartir" data-accion="compartir">Compartir receta</button>' : ''}
        </header>

        <div class="receta-columnas">
          <section class="seccion">
            <h2>Ingredientes</h2>
            <ul class="ingredientes">
              ${m.ingredientes.map((i) => `
                <li class="${i.tiene ? 'tiene' : 'no-tiene'}">
                  <span class="caja" role="img" aria-label="${i.tiene ? 'Lo tienes' : 'No lo tienes'}"></span>
                  <span>${esc(i.nombre)}${i.opcional ? ' <span class="secundario">(opcional)</span>' : ''}
                    ${i.nivel && i.nivel !== 'fresco' ? `<span class="aviso-nivel texto-nivel ${i.nivel}">${esc(this.#avisoDias(i.dias))}</span>` : ''}
                  </span>
                  <span class="cant">${esc(i.cantidad)}</span>
                </li>`).join('')}
            </ul>
            <p class="secundario pequeno">También necesitas ${esc(m.basicos.join(', '))}.</p>
            ${m.puedeCocinar ? '<button class="boton ancho" data-accion="cocinar">Ya la cociné</button>' : ''}
          </section>

          <section class="seccion">
            <h2>Preparación</h2>
            <ol class="pasos">${r.pasos.map((p) => `<li><span>${esc(p)}</span></li>`).join('')}</ol>
          </section>
        </div>
      </article>
    `);
  }

  #avisoDias(d) {
    if (d === 0) return 'El que tienes vence hoy';
    if (d === 1) return 'El que tienes vence mañana';
    return `El que tienes vence en ${d} días`;
  }
}
