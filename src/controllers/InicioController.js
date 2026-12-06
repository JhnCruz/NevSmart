import { Controller } from './Controller.js';
import { hoyISO } from '../core/dates.js';
import { enumerar } from '../core/texto.js';

export class InicioController extends Controller {
  mostrar() {
    this.view.montar(this.raiz, {
      alElegirAlimento: (id) => this.acciones.abrir(id),
      alCargarEjemplo: () => this.model.cargarEjemplo(),
      alActivarAvisos: () => this.router.ir('#/ajustes'),
    });
    this.refrescar();
  }

  async refrescar() {
    const hoy = hoyISO();
    const { grupos, porUsar, total } = this.model.resumen(hoy);
    const stats = await this.model.estadisticasMes(hoy);
    const permiso = this.model.alertas.permiso;
    const avisosActivos = await this.model.leerAjuste('avisosActivos', false);

    const primero = [...grupos.vencido, ...grupos.urgente, ...grupos.pronto]
      .slice(0, 6)
      .map((a) => Controller.presentar(a, hoy));

    this.view.render({
      hoy,
      titular: this.#titular(grupos),
      total,
      porUsar,
      vencidos: grupos.vencido.length,
      urgentes: grupos.vencido.length + grupos.urgente.length,
      pronto: grupos.pronto.length,
      conteos: this.model.alimentos.reduce((c, a) => ({ ...c, [a.zona]: (c[a.zona] ?? 0) + 1 }), {}),
      aprovechamiento: stats.aprovechamiento,
      consumidos: stats.consumidos,
      perdidos: stats.perdidos,
      mostrarAvisoPermiso: total > 0 && permiso === 'default' && !avisosActivos,
      primero,
      recetas: this.model.sugerirRecetas(hoy).slice(0, 3),
      nombreDe: (id) => this.model.catalogo.alimento(id)?.nombre ?? id,
    });
  }

  /** La frase principal del inicio: qué usar primero. */
  #titular(grupos) {
    const porUsar = [...grupos.urgente, ...grupos.pronto];
    if (porUsar.length) {
      const nombres = porUsar.slice(0, 3).map((a) => a.nombre.toLowerCase());
      if (porUsar.length > 3) nombres.push(`${porUsar.length - 3} más`);
      return `Usa primero ${enumerar(nombres)}.`;
    }
    if (grupos.vencido.length) return 'Revisa lo que ya venció.';
    return 'Todo lo que tienes está fresco.';
  }
}
