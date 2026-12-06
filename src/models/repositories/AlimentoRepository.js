import { db, STORES } from '../../core/db.js';
import { Alimento } from '../Alimento.js';

/** Persistencia del inventario en IndexedDB. Convierte registros <-> entidades. */
export class AlimentoRepository {
  async todos() {
    const filas = await db.todos(STORES.alimentos);
    return filas.map((f) => new Alimento(f));
  }

  async obtener(id) {
    const fila = await db.obtener(STORES.alimentos, id);
    return fila ? new Alimento(fila) : null;
  }

  guardar(alimento) {
    return db.guardar(STORES.alimentos, alimento.aJSON());
  }

  eliminar(id) {
    return db.eliminar(STORES.alimentos, id);
  }

  vaciar() {
    return db.vaciar(STORES.alimentos);
  }
}
