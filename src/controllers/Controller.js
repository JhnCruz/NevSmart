import { hoyISO } from '../core/dates.js';

/**
 * Clase base de los controladores. Un controlador recibe la intención del
 * usuario desde su vista, invoca al modelo y entrega a la vista los datos
 * ya preparados para pintar (modelo de vista).
 */
export class Controller {
  constructor({ model, view, raiz, router, acciones }) {
    this.model = model;
    this.view = view;
    this.raiz = raiz;
    this.router = router;
    this.acciones = acciones; // acciones compartidas sobre un alimento
  }

  /** Se llama al navegar a la ruta del controlador. */
  mostrar(_params) {}

  /** Se llama cuando el modelo cambia mientras esta pantalla está activa. */
  refrescar() {}

  /** Convierte una entidad Alimento en datos listos para la vista. */
  static presentar(alimento, hoy = hoyISO()) {
    return { ...alimento.aJSON(), nivel: alimento.nivel(hoy), dias: alimento.diasRestantes(hoy) };
  }
}
