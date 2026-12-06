import { normalizar } from '../../core/texto.js';

/** Peso de cada nivel del semáforo: lo que urge gastar puntúa más. */
const PESO_NIVEL = { urgente: 3, pronto: 2, fresco: 1 };
const PENALIZACION_FALTANTE = 1.5;
const BONO_COMPLETA = 2; // poder cocinarla ya, sin comprar nada

/**
 * Ordena recetas según lo que hay en la nevera, priorizando
 * los ingredientes próximos a caducar. Servicio puro (probado con Node).
 */
export class RecipeMatcher {
  /**
   * @param {Array} recetas      Recetas del catálogo
   * @param {Array} inventario   [{ catalogoId, nombre, nivel }] (sin vencidos)
   * @returns {Array} [{ receta, puntuacion, tengo, faltan, urgentes, lista }] ordenado
   */
  sugerir(recetas, inventario) {
    const disponibles = this.#indexar(inventario);

    return recetas
      .map((receta) => this.evaluar(receta, disponibles))
      .filter((r) => r.tengo.length > 0)
      .sort((a, b) => b.puntuacion - a.puntuacion || a.faltan.length - b.faltan.length);
  }

  evaluar(receta, disponibles) {
    const tengo = [];
    const faltan = [];
    const urgentes = [];
    let puntuacion = 0;
    let opcionalesPresentes = 0;

    for (const ing of receta.ingredientes) {
      const nivel = disponibles.get(ing.id);
      if (nivel) {
        tengo.push(ing.id);
        puntuacion += PESO_NIVEL[nivel] ?? 1;
        if (nivel === 'urgente' || nivel === 'pronto') urgentes.push(ing.id);
        if (ing.opcional) opcionalesPresentes++;
      } else if (!ing.opcional) {
        faltan.push(ing.id);
      }
    }

    // Recetas flexibles: piden "al menos N" de sus ingredientes opcionales.
    const faltanFlexibles = Math.max(0, (receta.alMenos ?? 0) - opcionalesPresentes);
    const totalFaltan = faltan.length + faltanFlexibles;
    puntuacion -= totalFaltan * PENALIZACION_FALTANTE;

    let lista = 'faltan-varios';
    if (totalFaltan === 0) { lista = 'lista'; puntuacion += BONO_COMPLETA; }
    else if (totalFaltan <= 2) lista = 'casi';

    return { receta, puntuacion: Math.round(puntuacion * 10) / 10, tengo, faltan, faltanFlexibles, urgentes, lista };
  }

  /** Mapa catalogoId -> mejor (más urgente) nivel disponible. */
  #indexar(inventario) {
    const orden = ['urgente', 'pronto', 'fresco'];
    const mapa = new Map();
    for (const item of inventario) {
      if (item.nivel === 'vencido') continue;
      const clave = item.catalogoId ?? normalizar(item.nombre);
      const actual = mapa.get(clave);
      if (!actual || orden.indexOf(item.nivel) < orden.indexOf(actual)) mapa.set(clave, item.nivel);
    }
    return mapa;
  }
}
