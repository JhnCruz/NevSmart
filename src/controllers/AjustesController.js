import { Controller } from './Controller.js';
import { Hoja } from '../views/Hoja.js';
import { toast } from '../core/dom.js';
import { hoyISO } from '../core/dates.js';

export const VERSION = '1.1.0';

export class AjustesController extends Controller {
  mostrar() {
    this.view.montar(this.raiz, {
      alAlternarAvisos: () => this.#alternarAvisos(),
      alProbarAviso: () => this.#probarAviso(),
      alExportar: () => this.#exportar(),
      alImportar: (archivo) => this.#importar(archivo),
      alCargarEjemplo: () => this.#cargarEjemplo(),
      alBorrarTodo: () => this.#borrarTodo(),
    });
    this.refrescar();
  }

  async refrescar() {
    this.view.render({
      version: VERSION,
      avisos: {
        permiso: this.model.alertas.permiso,
        activos: await this.model.leerAjuste('avisosActivos', false),
        periodico: await this.model.leerAjuste('revisionPeriodica', false),
      },
    });
  }

  async #alternarAvisos() {
    const activos = await this.model.leerAjuste('avisosActivos', false);
    if (activos && this.model.alertas.permiso === 'granted') {
      await this.model.alertas.desactivar();
      await this.model.escribirAjuste('avisosActivos', false);
      toast('Avisos desactivados.');
    } else {
      const { permiso, periodico } = await this.model.alertas.activar();
      await this.model.escribirAjuste('revisionPeriodica', periodico);
      await this.model.escribirAjuste('avisosActivos', permiso === 'granted');
      toast(permiso === 'granted' ? 'Avisos activados.' : 'Windows no dio permiso para notificaciones. Puedes darlo en la configuración del sistema.');
    }
    this.refrescar();
  }

  async #probarAviso() {
    const { texto } = this.model.resumen();
    const ok = await this.model.alertas.notificar('NevSmart', texto);
    if (!ok) toast('No se pudo mostrar el aviso.');
  }

  async #exportar() {
    const datos = await this.model.exportar();
    const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nevsmart-respaldo-${hoyISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Copia exportada.');
  }

  async #importar(archivo) {
    const ok = await Hoja.confirmar({
      titulo: 'Importar copia',
      mensaje: 'Todo lo que hay ahora en NevSmart se reemplazará por el contenido de la copia.',
      textoAceptar: 'Importar',
    });
    if (!ok) return;
    try {
      await this.model.importar(JSON.parse(await archivo.text()));
      toast('Copia importada.');
    } catch (e) {
      toast(e instanceof SyntaxError ? 'El archivo no es un JSON válido.' : e.message);
    }
    this.refrescar();
  }

  async #cargarEjemplo() {
    await this.model.cargarEjemplo();
    toast('Datos de ejemplo cargados.', { texto: 'Ir al inicio', fn: () => this.router.ir('#/inicio') });
  }

  async #borrarTodo() {
    const ok = await Hoja.confirmar({
      titulo: '¿Borrar todo?',
      mensaje: 'Se eliminarán tus alimentos, el historial y lo que NevSmart aprendió. No se puede deshacer.',
      textoAceptar: 'Borrar todo',
      peligro: true,
    });
    if (!ok) return;
    await this.model.alertas.desactivar();
    await this.model.borrarTodo();
    toast('Se borró todo.');
    this.refrescar();
  }
}
