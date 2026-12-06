import { normalizar } from '../../core/texto.js';

/**
 * Datos de referencia de solo lectura (alimentos y recetas), cargados
 * desde /data. El service worker los guarda en caché para uso offline.
 */
export class CatalogoRepository {
  #alimentos = [];
  #recetas = [];
  #porId = new Map();

  async cargar() {
    const [a, r] = await Promise.all([
      fetch('data/alimentos.json').then((res) => res.json()),
      fetch('data/recetas.json').then((res) => res.json()),
    ]);
    this.#alimentos = a.alimentos;
    this.#recetas = r.recetas;
    this.#porId = new Map(this.#alimentos.map((x) => [x.id, x]));
  }

  /** Datos de ejemplo (solo se descargan cuando se piden). */
  cargarEjemplo() {
    return fetch('data/ejemplo.json').then((res) => res.json());
  }

  get alimentos() { return this.#alimentos; }
  get recetas() { return this.#recetas; }

  alimento(id) { return this.#porId.get(id) ?? null; }
  receta(id) { return this.#recetas.find((r) => r.id === id) ?? null; }

  /** Busca en el catálogo por nombre, ignorando mayúsculas y acentos. */
  buscar(texto, limite = 8) {
    const q = normalizar(texto);
    if (!q) return [];
    const empiezan = [];
    const contienen = [];
    for (const a of this.#alimentos) {
      const n = normalizar(a.nombre);
      if (n.startsWith(q)) empiezan.push(a);
      else if (n.includes(q)) contienen.push(a);
    }
    return [...empiezan, ...contienen].slice(0, limite);
  }

  /** Coincidencia exacta por nombre (para enlazar alimentos escritos a mano). */
  porNombre(nombre) {
    const q = normalizar(nombre);
    return this.#alimentos.find((a) => normalizar(a.nombre) === q) ?? null;
  }
}
