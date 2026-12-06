import { db, STORES } from '../../core/db.js';

/**
 * Registro de alimentos que salieron de la nevera.
 * motivo: 'consumido' | 'echado-a-perder' | 'descartado'
 */
export class HistorialRepository {
  todos() {
    return db.todos(STORES.historial);
  }

  registrar({ alimento, motivo, fechaSalida }) {
    return db.guardar(STORES.historial, {
      id: crypto.randomUUID(),
      alimentoId: alimento.id,
      nombre: alimento.nombre,
      catalogoId: alimento.catalogoId,
      categoria: alimento.categoria,
      motivo,
      fechaIngreso: alimento.fechaIngreso,
      fechaSalida,
    });
  }

  eliminar(id) {
    return db.eliminar(STORES.historial, id);
  }

  importar(registro) {
    return db.guardar(STORES.historial, registro);
  }

  vaciar() {
    return db.vaciar(STORES.historial);
  }
}
