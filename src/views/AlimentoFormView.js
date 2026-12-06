import { View } from './View.js';
import { esc } from '../core/dom.js';
import { formatoLargo } from '../core/dates.js';
import { ZONAS, ESTADOS, MADUREZ, TIPOS_FECHA } from '../models/Alimento.js';

const AYUDA_SIN_CATALOGO = 'Si eliges una sugerencia, NevSmart calcula la fecha por ti.';
const AYUDA_CON_CATALOGO = 'NevSmart conoce este alimento y calcula la fecha por ti.';

export const UNIDADES = ['pza', 'kg', 'g', 'l', 'ml', 'paquete', 'manojo', 'lata', 'porción', 'cabeza'];

function segmentado(nombre, opciones, valor) {
  return `<div class="segmentado" role="radiogroup">${Object.entries(opciones).map(([id, texto]) => `
    <label><input type="radio" name="${nombre}" value="${id}" ${id === valor ? 'checked' : ''}><span>${esc(texto)}</span></label>`).join('')}</div>`;
}

export class AlimentoFormView extends View {
  montar(raiz, manejadores) {
    super.montar(raiz, manejadores);
    return this;
  }

  render({ modo, datos, mostrarMadurez }) {
    const zonas = Object.fromEntries(Object.entries(ZONAS).map(([id, z]) => [id, z.nombre]));
    this.pintar(`
      <h1>${modo === 'editar' ? 'Editar alimento' : 'Agregar alimento'}</h1>
      <form class="formulario" novalidate>
        <div class="campo">
          <label for="nombre">¿Qué vas a guardar?</label>
          <input class="entrada" id="nombre" name="nombre" value="${esc(datos.nombre)}" placeholder="Fresas, pollo, leche…" autocomplete="off" required>
          <div class="sugerencias" id="sugerencias" aria-label="Sugerencias del catálogo"></div>
          <span class="ayuda" id="ayuda-catalogo">${datos.catalogoId ? AYUDA_CON_CATALOGO : AYUDA_SIN_CATALOGO}</span>
        </div>

        <div class="fila">
          <div class="campo">
            <label for="cantidad">Cantidad</label>
            <input class="entrada" id="cantidad" name="cantidad" type="number" min="0.1" step="0.1" inputmode="decimal" value="${esc(datos.cantidad)}">
          </div>
          <div class="campo">
            <label for="unidad">Unidad</label>
            <select class="entrada" id="unidad" name="unidad">
              ${UNIDADES.map((u) => `<option ${u === datos.unidad ? 'selected' : ''}>${u}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="campo"><span class="rotulo">¿Dónde lo guardas?</span>${segmentado('zona', zonas, datos.zona)}</div>
        <div class="campo"><span class="rotulo">Estado</span>${segmentado('estado', ESTADOS, datos.estado)}</div>
        <div class="campo" id="campo-madurez" ${mostrarMadurez ? '' : 'hidden'}>
          <span class="rotulo">Madurez</span>${segmentado('madurez', MADUREZ, datos.madurez ?? 'punto')}
        </div>

        <div class="campo">
          <span class="rotulo">Fecha límite</span>
          ${segmentado('tipoFecha', TIPOS_FECHA, datos.tipoFecha)}
          <span class="ayuda">Si el empaque trae fecha, elige caducidad o consumo preferente. Para frutas, verduras y carnes frescas, deja que NevSmart la estime.</span>
        </div>

        <div class="fila responsiva">
          <div class="campo">
            <label for="fechaIngreso">Guardado el</label>
            <input class="entrada" id="fechaIngreso" name="fechaIngreso" type="date" value="${esc(datos.fechaIngreso)}">
          </div>
          <div class="campo">
            <label for="fechaLimite">Usar antes del</label>
            <input class="entrada" id="fechaLimite" name="fechaLimite" type="date" value="${esc(datos.fechaLimite ?? '')}">
          </div>
        </div>

        <div id="estimacion" aria-live="polite"></div>

        <div class="campo">
          <label for="notas">Notas <span class="secundario">(opcional)</span></label>
          <textarea class="entrada" id="notas" name="notas" placeholder="Para la comida del domingo">${esc(datos.notas)}</textarea>
        </div>

        <ul class="errores" id="errores" role="alert"></ul>

        <div class="acciones-form">
          <button class="boton" type="submit">${modo === 'editar' ? 'Guardar cambios' : 'Guardar alimento'}</button>
          <a class="boton contorno" href="${modo === 'editar' ? '#/inventario' : '#/inicio'}">Cancelar</a>
        </div>
      </form>
    `);
    this.#enlazar();
  }

  #enlazar() {
    const h = this.manejadores;
    const form = this.$('form');
    this.$('#nombre').addEventListener('input', (e) => h.alEscribirNombre(e.target.value));
    this.delegar('click', '[data-catalogo]', (el) => h.alElegirCatalogo(el.dataset.catalogo));
    this.delegar('click', '[data-mover]', (el) => h.alSugerirZona(el.dataset.mover));
    form.addEventListener('change', (e) => {
      if (e.target.name !== 'nombre' && e.target.name !== 'notas') h.alCambiar(this.leer());
    });
    form.addEventListener('submit', (e) => { e.preventDefault(); h.alGuardar(this.leer()); });
  }

  leer() {
    const f = new FormData(this.$('form'));
    return {
      nombre: f.get('nombre'),
      cantidad: Number(f.get('cantidad')),
      unidad: f.get('unidad'),
      zona: f.get('zona'),
      estado: f.get('estado'),
      madurez: this.$('#campo-madurez').hidden ? null : f.get('madurez'),
      tipoFecha: f.get('tipoFecha'),
      fechaIngreso: f.get('fechaIngreso'),
      fechaLimite: f.get('fechaLimite') || null,
      notas: f.get('notas'),
    };
  }

  mostrarSugerencias(lista) {
    this.$('#sugerencias').innerHTML = lista.map((a) =>
      `<button type="button" class="sugerencia" data-catalogo="${esc(a.id)}">${esc(a.nombre)}</button>`).join('');
  }

  /** Aplica los valores por defecto de un alimento del catálogo. */
  aplicarCatalogo({ nombre, icono, unidad, zona, tipoFecha, mostrarMadurez }) {
    this.$('#nombre').value = nombre;
    this.$('#unidad').value = unidad;
    this.$(`input[name="zona"][value="${zona}"]`).checked = true;
    this.$(`input[name="tipoFecha"][value="${tipoFecha}"]`).checked = true;
    this.$('#campo-madurez').hidden = !mostrarMadurez;
    this.$('#sugerencias').innerHTML = '';
    this.$('#ayuda-catalogo').textContent = AYUDA_CON_CATALOGO;
  }

  desvincularCatalogo() {
    this.$('#campo-madurez').hidden = true;
    this.$('#ayuda-catalogo').textContent = AYUDA_SIN_CATALOGO;
  }

  marcarZona(zona) {
    this.$(`input[name="zona"][value="${zona}"]`).checked = true;
  }

  /** Muestra la estimación y, si la fecha es estimada, la escribe en el campo. */
  mostrarEstimacion(est, tipoFecha) {
    const caja = this.$('#estimacion');
    const limite = this.$('#fechaLimite');
    const estimada = tipoFecha === 'estimada';
    limite.readOnly = estimada && Boolean(est?.fecha);

    if (!est) { caja.innerHTML = ''; return; }

    if (!est.recomendado) {
      caja.innerHTML = `
        <div class="estimacion alerta">
          <strong>${esc(est.detalle[0])}</strong>
          ${est.zonaSugerida ? `<button type="button" class="boton contorno" data-mover="${esc(est.zonaSugerida)}">Guardar en ${esc(ZONAS[est.zonaSugerida].nombre.toLowerCase())}</button>` : ''}
        </div>`;
      return;
    }

    if (!est.fecha) {
      caja.innerHTML = estimada ? `<div class="estimacion alerta"><strong>${esc(est.detalle[0])}</strong></div>` : '';
      return;
    }

    if (estimada) limite.value = est.fecha;
    caja.innerHTML = `
      <div class="estimacion">
        <strong>${estimada ? 'Le calculamos' : 'Por lo general dura'} ${est.dias} día${est.dias === 1 ? '' : 's'}${estimada ? `, hasta el ${esc(formatoLargo(est.fecha))}` : ''}.</strong>
        <ul>${est.detalle.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
        ${estimada ? '' : '<span class="ayuda">Escribe la fecha del empaque. Este dato es solo de referencia.</span>'}
      </div>`;
  }

  mostrarErrores(errores) {
    this.$('#errores').innerHTML = errores.map((e) => `<li>${esc(e)}</li>`).join('');
  }
}
