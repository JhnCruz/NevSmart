import { Hoja } from '../views/Hoja.js';
import { toast, esc } from '../core/dom.js';
import { formatoLargo, textoDiasRestantes, hoyISO } from '../core/dates.js';
import { ZONAS } from '../models/Alimento.js';

const MENSAJES = {
  consumido: 'Marcado como consumido.',
  'echado-a-perder': 'Marcado como echado a perder.',
  descartado: 'Quitado de la nevera.',
};

/**
 * Acciones sobre un alimento compartidas por Inicio e Inventario:
 * consumir, marcar como echado a perder, mover de zona o editar.
 */
export class AccionesAlimento {
  constructor({ model, router }) {
    this.model = model;
    this.router = router;
  }

  async abrir(id) {
    const a = this.model.obtener(id);
    if (!a) return;
    const hoy = hoyISO();
    const dias = a.diasRestantes(hoy);
    const catalogo = a.catalogoId ? this.model.catalogo.alimento(a.catalogoId) : null;

    const opciones = [
      { accion: 'consumido', texto: 'Me lo comí o lo usé' },
      { accion: 'echado-a-perder', texto: 'Se echó a perder', detalle: a.tipoFecha === 'estimada' ? 'NevSmart ajustará la fecha estimada la próxima vez.' : '' },
      { accion: 'descartado', texto: 'Lo tiré o lo regalé' },
    ];
    for (const [zona, z] of Object.entries(ZONAS)) {
      if (zona === a.zona) continue;
      if (catalogo && catalogo.vida?.[zona] == null && a.estado !== 'cocinado') continue;
      if (!catalogo && zona !== 'congelador') continue;
      opciones.push({ accion: `mover:${zona}`, texto: zona === 'congelador' ? 'Congelar' : `Pasar a ${z.nombre.toLowerCase()}`, detalle: 'Se recalcula la fecha.' });
    }
    opciones.push({ accion: 'editar', texto: 'Editar' });

    const r = await Hoja.abrir({
      titulo: a.nombre,
      subtitulo: `${textoDiasRestantes(dias).replace(/^./, (c) => c.toUpperCase())}, ${formatoLargo(a.fechaLimite)}.`,
      cuerpo: a.notas ? `<p>${esc(a.notas)}</p>` : '',
      opciones,
    });
    if (!r) return;

    if (r.accion === 'editar') return this.router.ir(`#/editar/${a.id}`);
    if (r.accion.startsWith('mover:')) {
      const zona = r.accion.split(':')[1];
      const res = await this.model.mover(a.id, zona);
      if (res?.ok) toast(`${a.nombre}: ahora en ${ZONAS[zona].nombre.toLowerCase()}, ${textoDiasRestantes(res.alimento.diasRestantes())}.`);
      return;
    }
    await this.retirar(a.id, r.accion);
  }

  async retirar(id, motivo) {
    const resultado = await this.model.retirar(id, motivo);
    if (!resultado) return;
    let mensaje = MENSAJES[motivo];
    if (resultado.aprendizaje) {
      mensaje = resultado.aprendizaje.direccion === 'menos'
        ? `La próxima vez estimaré menos días para ${resultado.alimento.nombre.toLowerCase()}.`
        : `La próxima vez estimaré más días para ${resultado.alimento.nombre.toLowerCase()}.`;
    }
    toast(mensaje, { texto: 'Deshacer', fn: () => this.model.deshacerRetiro(resultado) });
  }
}
