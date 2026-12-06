import { Controller } from './Controller.js';
import { Hoja } from '../views/Hoja.js';
import { esc, toast } from '../core/dom.js';
import { hoyISO } from '../core/dates.js';

const ORDEN = ['urgente', 'pronto', 'fresco'];

export class RecetaDetalleController extends Controller {
  #receta = null;

  mostrar({ id }) {
    this.#receta = this.model.catalogo.receta(id);
    this.view.montar(this.raiz, { alCocinar: () => this.#cocinar(), alCompartir: () => this.#compartir() });
    this.refrescar();
  }

  /** Comparte la receta como texto con la hoja Compartir del sistema. */
  async #compartir() {
    const r = this.#receta;
    if (!r || !navigator.share) return;
    const nombres = r.ingredientes.map((i) => `• ${this.model.catalogo.alimento(i.id)?.nombre ?? i.id}${i.cantidad ? `: ${i.cantidad}` : ''}`);
    const pasos = r.pasos.map((p, n) => `${n + 1}. ${p}`);
    const text = [`${r.nombre} (${r.tiempo} min)`, '', 'Ingredientes:', ...nombres, '', 'Preparación:', ...pasos, '', 'Compartido desde NevSmart'].join('\n');
    try {
      await navigator.share({ title: r.nombre, text });
    } catch (e) {
      if (e.name !== 'AbortError') toast('No se pudo compartir la receta.');
    }
  }

  refrescar() {
    if (!this.#receta) return this.view.render(null);
    const hoy = hoyISO();
    const disponibles = this.#disponibles(hoy);

    const ingredientes = this.#receta.ingredientes.map((ing) => {
      const c = this.model.catalogo.alimento(ing.id);
      const enNevera = disponibles.get(ing.id);
      return {
        nombre: c?.nombre ?? ing.id,
        cantidad: ing.cantidad,
        opcional: Boolean(ing.opcional),
        tiene: Boolean(enNevera),
        nivel: enNevera?.[0]?.nivel(hoy) ?? null,
        dias: enNevera?.[0]?.diasRestantes(hoy) ?? null,
      };
    });

    this.view.render({
      receta: this.#receta,
      ingredientes,
      basicos: ['sal', 'aceite', 'pimienta'],
      puedeCocinar: ingredientes.some((i) => i.tiene),
    });
  }

  /** Mapa catalogoId -> alimentos no vencidos, el más urgente primero. */
  #disponibles(hoy) {
    const mapa = new Map();
    for (const a of this.model.alimentos) {
      const nivel = a.nivel(hoy);
      if (nivel === 'vencido' || !a.catalogoId) continue;
      if (!mapa.has(a.catalogoId)) mapa.set(a.catalogoId, []);
      mapa.get(a.catalogoId).push(a);
    }
    for (const lista of mapa.values()) lista.sort((x, y) => ORDEN.indexOf(x.nivel(hoy)) - ORDEN.indexOf(y.nivel(hoy)));
    return mapa;
  }

  /** Permite marcar como usados los ingredientes de la receta en un solo paso. */
  async #cocinar() {
    const hoy = hoyISO();
    const disponibles = this.#disponibles(hoy);
    const candidatos = this.#receta.ingredientes
      .map((ing) => disponibles.get(ing.id)?.[0])
      .filter(Boolean);
    if (!candidatos.length) return;

    const r = await Hoja.abrir({
      titulo: '¿Qué se terminó?',
      subtitulo: 'Marca lo que usaste por completo. Lo demás se queda en tu nevera.',
      cuerpo: `<div class="checks">${candidatos.map((a) => `
        <label><input type="checkbox" name="usados" value="${esc(a.id)}" ${a.nivel(hoy) !== 'fresco' ? 'checked' : ''}>
          ${esc(a.nombre)}</label>`).join('')}</div>`,
      botones: [
        { accion: 'cancelar', texto: 'Cancelar', estilo: 'contorno' },
        { accion: 'aceptar', texto: 'Quitar de la nevera' },
      ],
    });
    if (r?.accion !== 'aceptar') return;

    const usados = r.datos.getAll('usados');
    for (const id of usados) await this.model.retirar(id, 'consumido');
    toast(usados.length === 1 ? 'Se quitó 1 alimento de tu nevera.' : usados.length ? `Se quitaron ${usados.length} alimentos de tu nevera.` : 'Tu nevera no cambió.');
  }
}
