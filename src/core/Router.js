/**
 * Router basado en hash (#/ruta/:param). Funciona en hosting estático
 * y dentro del paquete de la Microsoft Store sin configuración extra.
 */
export class Router {
  #rutas = [];
  #porDefecto = '#/inicio';
  #alCambiar = null;

  /** Registra un patrón como '/editar/:id' y su manejador. */
  agregar(patron, manejador) {
    const claves = [];
    const regex = new RegExp(
      '^' + patron.replace(/:(\w+)/g, (_, clave) => { claves.push(clave); return '([^/]+)'; }) + '$'
    );
    this.#rutas.push({ patron, regex, claves, manejador });
    return this;
  }

  porDefecto(hash) {
    this.#porDefecto = hash;
    return this;
  }

  /** Callback opcional tras cada navegación (p. ej. marcar la pestaña activa). */
  alCambiar(fn) {
    this.#alCambiar = fn;
    return this;
  }

  iniciar() {
    window.addEventListener('hashchange', () => this.#resolver());
    this.#resolver();
  }

  ir(hash) {
    if (location.hash === hash) this.#resolver();
    else location.hash = hash;
  }

  #resolver() {
    const ruta = (location.hash || this.#porDefecto).slice(1);
    for (const r of this.#rutas) {
      const m = ruta.match(r.regex);
      if (m) {
        const params = Object.fromEntries(r.claves.map((c, i) => [c, decodeURIComponent(m[i + 1])]));
        r.manejador(params);
        this.#alCambiar?.(r.patron);
        return;
      }
    }
    location.hash = this.#porDefecto;
  }
}
