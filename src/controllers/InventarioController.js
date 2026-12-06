import { Controller } from './Controller.js';
import { hoyISO } from '../core/dates.js';
import { normalizar } from '../core/texto.js';
import { ZONAS } from '../models/Alimento.js';

export class InventarioController extends Controller {
  #zona = 'todas';
  #busqueda = '';

  mostrar({ zona } = {}) {
    this.#zona = zona in ZONAS ? zona : 'todas';
    this.#busqueda = '';
    this.view.montar(this.raiz, {
      alBuscar: (texto) => { this.#busqueda = texto; this.refrescar(); },
      alFiltrarZona: (zona) => { this.#zona = zona; this.refrescar(); },
      alElegirAlimento: (id) => this.acciones.abrir(id),
      alCargarEjemplo: () => this.model.cargarEjemplo(),
    });
    this.refrescar();
  }

  refrescar() {
    const hoy = hoyISO();
    const todos = this.model.alimentos;
    const q = normalizar(this.#busqueda);

    const conteos = {};
    for (const a of todos) conteos[a.zona] = (conteos[a.zona] ?? 0) + 1;

    const alimentos = todos
      .filter((a) => this.#zona === 'todas' || a.zona === this.#zona)
      .filter((a) => !q || normalizar(a.nombre).includes(q))
      .map((a) => Controller.presentar(a, hoy));

    this.view.render({ alimentos, zona: this.#zona, conteos, total: todos.length, busqueda: this.#busqueda });
  }
}
