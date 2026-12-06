import { Controller } from './Controller.js';

export class RecetasController extends Controller {
  #filtro = 'todas';

  mostrar() {
    this.view.montar(this.raiz, {
      alFiltrar: (f) => { this.#filtro = f; this.refrescar(); },
    });
    this.refrescar();
  }

  refrescar() {
    const todas = this.model.sugerirRecetas();
    const conteos = {
      todas: todas.length,
      lista: todas.filter((s) => s.lista === 'lista').length,
      casi: todas.filter((s) => s.lista === 'casi').length,
    };
    const sugerencias = this.#filtro === 'todas' ? todas : todas.filter((s) => s.lista === this.#filtro);

    this.view.render({
      sugerencias,
      filtro: this.#filtro,
      conteos,
      inventarioVacio: this.model.alimentos.length === 0,
      nombreDe: (id) => this.model.catalogo.alimento(id)?.nombre ?? id,
    });
  }
}
