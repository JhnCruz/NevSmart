import { View } from './View.js';
import { esc } from '../core/dom.js';
import { listaAlimentos, estadoVacio } from './componentes.js';
import { ZONAS } from '../models/Alimento.js';

export class InventarioView extends View {
  montar(raiz, manejadores) {
    super.montar(raiz, manejadores);
    this.pintar(`
      <h1>Mi nevera</h1>
      <div class="seccion">
        <label class="buscador">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
          <span class="oculto">Buscar alimento</span>
          <input type="search" id="buscar" placeholder="Buscar alimento" autocomplete="off">
        </label>
        <div class="pestanas" role="group" aria-label="Filtrar por lugar" id="zonas"></div>
        <div id="resultados"></div>
      </div>
    `);
    this.$('#buscar').addEventListener('input', (e) => manejadores.alBuscar(e.target.value));
    this.delegar('click', '[data-zona]', (el) => manejadores.alFiltrarZona(el.dataset.zona));
    this.delegar('click', '.renglon', (el) => manejadores.alElegirAlimento(el.dataset.id));
    this.delegar('click', '[data-accion="ejemplo"]', () => manejadores.alCargarEjemplo());
    return this;
  }

  /** Solo repinta filtros y resultados, para no perder el foco del buscador. */
  render({ alimentos, zona, conteos, total, busqueda }) {
    const opciones = [['todas', 'Todo', total], ...Object.entries(ZONAS).map(([id, z]) => [id, z.nombre, conteos[id] ?? 0])];
    this.$('#zonas').innerHTML = opciones.map(([id, texto, n]) => `
      <button class="pestana" data-zona="${id}" aria-pressed="${zona === id}">${esc(texto)}<span class="n">${n}</span></button>`).join('');
    // En pantallas angostas, el separador elegido debe quedar a la vista.
    const elegido = this.$('#zonas [aria-pressed="true"]');
    if (elegido) this.$('#zonas').scrollLeft = elegido.offsetLeft - 10;

    let contenido;
    if (total === 0) {
      contenido = estadoVacio({
        titulo: 'Aún no hay alimentos',
        texto: 'Agrega lo que tienes guardado para empezar a llevar la cuenta.',
        acciones: `<a class="boton" href="#/agregar">Agregar alimento</a>
                   <button class="boton contorno" data-accion="ejemplo">Ver con datos de ejemplo</button>`,
      });
    } else if (alimentos.length === 0) {
      contenido = `<p class="secundario">Ningún alimento coincide${busqueda ? ` con “${esc(busqueda)}”` : ''}.</p>`;
    } else {
      contenido = listaAlimentos(alimentos, { columnas: true });
    }
    this.$('#resultados').innerHTML = contenido;
  }
}
