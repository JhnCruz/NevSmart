import { View } from './View.js';
import { esc } from '../core/dom.js';
import { listaRecetas, estadoVacio } from './componentes.js';

const FILTROS = { todas: 'Todas', lista: 'Tengo todo', casi: 'Me faltan 1 o 2' };

export class RecetasView extends View {
  montar(raiz, manejadores) {
    super.montar(raiz, manejadores);
    this.delegar('click', '[data-filtro]', (el) => manejadores.alFiltrar(el.dataset.filtro));
    return this;
  }

  render({ sugerencias, filtro, conteos, nombreDe, inventarioVacio }) {
    let contenido;
    if (inventarioVacio) {
      contenido = estadoVacio({
        titulo: 'Sin ingredientes todavía',
        texto: 'Cuando agregues alimentos, aquí aparecerán recetas que usan primero lo que está por vencer.',
        acciones: '<a class="boton" href="#/agregar">Agregar alimento</a>',
      });
    } else if (!sugerencias.length) {
      contenido = '<p class="secundario">Ninguna receta con este filtro. Prueba con “Todas”.</p>';
    } else {
      contenido = listaRecetas(sugerencias, nombreDe);
    }

    this.pintar(`
      <header class="portada">
        <h1>Recetas</h1>
        <p class="secundario">Primero las que usan lo que vence antes.</p>
      </header>
      <div class="seccion">
        <div class="pestanas" role="group" aria-label="Filtrar recetas">
          ${Object.entries(FILTROS).map(([id, t]) => `
            <button class="pestana" data-filtro="${id}" aria-pressed="${filtro === id}">${esc(t)}<span class="n">${conteos[id]}</span></button>`).join('')}
        </div>
        ${contenido}
      </div>
    `);
  }
}
