import { View } from './View.js';
import { esc } from '../core/dom.js';
import { formatoLargo } from '../core/dates.js';
import { listaAlimentos, listaRecetas, estadoVacio } from './componentes.js';
import { ZONAS } from '../models/Alimento.js';

/** Separadores de la caja: "Por vencer" es el elegido; las zonas llevan a Mi nevera. */
function separadores(conteos = {}) {
  return `
    <nav class="pestanas enlaces" aria-label="Zonas de la nevera">
      <span class="pestana" aria-current="true"><span id="t-primero">Por vencer</span></span>
      ${Object.entries(ZONAS).map(([id, z]) => `
        <a class="pestana" data-zona="${id}" href="#/inventario/${id}">${esc(z.nombre)}<span class="n">${conteos[id] ?? 0}</span></a>`).join('')}
    </nav>`;
}

export class InicioView extends View {
  montar(raiz, manejadores) {
    super.montar(raiz, manejadores);
    this.delegar('click', '.renglon', (el) => manejadores.alElegirAlimento(el.dataset.id));
    this.delegar('click', '[data-accion="ejemplo"]', () => manejadores.alCargarEjemplo());
    this.delegar('click', '[data-accion="avisos"]', () => manejadores.alActivarAvisos());
    return this;
  }

  /** @param {object} m modelo de vista preparado por el controlador */
  render(m) {
    const portada = (titulo) => `
      <header class="portada">
        <p class="fecha">${esc(formatoLargo(m.hoy))}</p>
        <h1>${esc(titulo)}</h1>
      </header>`;

    if (m.total === 0) {
      this.pintar(`
        ${portada('Tu nevera está vacía.')}
        <div class="seccion con-ficha">
        ${separadores()}
        <div class="tarjeta-vacia">${estadoVacio({
          titulo: 'Empieza por lo que compraste hoy',
          texto: 'Registra cada alimento y dónde lo guardas. NevSmart calcula cuánto le queda y te dice qué usar primero.',
          acciones: '<button class="boton contorno" data-accion="ejemplo">Ver con datos de ejemplo</button>',
        })}</div>
        </div>`);
      return;
    }

    this.pintar(`
      ${portada(m.titular)}

      <div class="inicio-cuerpo">
        <div class="seccion">
          ${m.mostrarAvisoPermiso ? `
            <div class="franja">
              <p>Activa los avisos para saber cuándo algo está por vencer, aunque no abras la app.</p>
              <button class="boton contorno" data-accion="avisos">Activar avisos</button>
            </div>` : ''}

          <section class="seccion con-ficha" aria-label="Por vencer">
            <h2 class="oculto">Por vencer</h2>
            ${separadores(m.conteos)}
            ${m.primero.length
              ? listaAlimentos(m.primero)
              : '<div class="tarjeta-vacia"><p class="secundario">Nada vence en los próximos tres días.</p></div>'}
            <a class="ver-todo" href="#/inventario">Ver toda la nevera</a>
          </section>
        </div>

        <div class="lateral">
          <div class="cuentas-ficha" role="group" aria-label="Resumen">
            <div><b>${m.total}</b><span>alimentos</span></div>
            <div class="urgente"><b>${m.urgentes}</b><span>urgentes o vencidos</span></div>
            <div class="pronto"><b>${m.pronto}</b><span>úsalos pronto</span></div>
          </div>
          <section class="seccion con-ficha" aria-labelledby="t-ideas">
            <div class="seccion-cabecera titulo-ficha">
              <h2 id="t-ideas">Para cocinar hoy</h2>
              <a href="#/recetas">Todas las recetas</a>
            </div>
            ${m.recetas.length
              ? listaRecetas(m.recetas, m.nombreDe)
              : '<p class="secundario">Agrega más alimentos para ver recetas.</p>'}
          </section>

          ${m.aprovechamiento !== null ? `<p class="cuentas">Este mes aprovechaste <strong>${m.consumidos}</strong> de <strong>${m.consumidos + m.perdidos}</strong> alimentos.</p>` : ''}
        </div>
      </div>
    `);
  }
}
