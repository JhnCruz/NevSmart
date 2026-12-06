import { db, STORES } from '../../core/db.js';

/** Almacén clave-valor para preferencias y factores personales de vida útil. */
export class AjustesRepository {
  async leer(clave, porDefecto = null) {
    const fila = await db.obtener(STORES.ajustes, clave);
    return fila ? fila.valor : porDefecto;
  }

  escribir(clave, valor) {
    return db.guardar(STORES.ajustes, { clave, valor });
  }

  todos() {
    return db.todos(STORES.ajustes);
  }

  vaciar() {
    return db.vaciar(STORES.ajustes);
  }
}
