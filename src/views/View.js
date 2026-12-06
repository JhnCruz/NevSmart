/**
 * Clase base de las vistas. Una vista solo pinta datos y avisa de las
 * intenciones del usuario mediante los manejadores que le da su controlador.
 * No contiene reglas de negocio ni accede a datos.
 */
export class View {
  /** Crea un contenedor nuevo dentro de `raiz` (los oyentes viejos se descartan con el anterior). */
  montar(raiz, manejadores = {}) {
    this.el = document.createElement('section');
    this.el.className = 'vista';
    this.manejadores = manejadores;
    raiz.replaceChildren(this.el);
    return this;
  }

  pintar(html) {
    this.el.innerHTML = html;
  }

  /** Delegación de eventos: un solo oyente por tipo para todos los elementos que coincidan. */
  delegar(evento, selector, fn) {
    this.el.addEventListener(evento, (e) => {
      const objetivo = e.target.closest(selector);
      if (objetivo && this.el.contains(objetivo)) fn(objetivo, e);
    });
  }

  $(selector) {
    return this.el.querySelector(selector);
  }
}
