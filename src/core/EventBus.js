/**
 * Implementación mínima del patrón Observer.
 * Los modelos extienden EventBus para notificar cambios sin conocer a las vistas.
 */
export class EventBus {
  #oyentes = new Map();

  on(evento, fn) {
    if (!this.#oyentes.has(evento)) this.#oyentes.set(evento, new Set());
    this.#oyentes.get(evento).add(fn);
    return () => this.off(evento, fn);
  }

  off(evento, fn) {
    this.#oyentes.get(evento)?.delete(fn);
  }

  emit(evento, datos) {
    this.#oyentes.get(evento)?.forEach((fn) => fn(datos));
  }
}
