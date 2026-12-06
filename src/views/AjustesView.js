import { View } from './View.js';
import { esc } from '../core/dom.js';

export class AjustesView extends View {
  montar(raiz, manejadores) {
    super.montar(raiz, manejadores);
    this.delegar('click', '[data-accion]', (el) => {
      const mapa = {
        avisos: manejadores.alAlternarAvisos,
        probar: manejadores.alProbarAviso,
        exportar: manejadores.alExportar,
        importar: () => this.$('#archivo').click(),
        ejemplo: manejadores.alCargarEjemplo,
        borrar: manejadores.alBorrarTodo,
      };
      mapa[el.dataset.accion]?.();
    });
    this.delegar('change', '#archivo', (el) => {
      const archivo = el.files?.[0];
      if (archivo) manejadores.alImportar(archivo);
      el.value = '';
    });
    return this;
  }

  render({ avisos, version }) {
    const activos = avisos.permiso === 'granted' && avisos.activos;
    let estado;
    if (avisos.permiso === 'unsupported') estado = 'Este navegador no admite notificaciones.';
    else if (avisos.permiso === 'denied') estado = 'Las notificaciones están bloqueadas. Actívalas en la configuración de Windows o del navegador.';
    else if (activos) estado = avisos.periodico
      ? 'Activados. NevSmart revisa tu nevera aunque la app esté cerrada.'
      : 'Activados. Verás el aviso al abrir la app.';
    else estado = 'Desactivados.';
    const puedeCambiar = avisos.permiso !== 'unsupported' && avisos.permiso !== 'denied';

    this.pintar(`
      <h1>Ajustes</h1>
      <div class="ajustes">
        <section class="bloque" aria-labelledby="t-avisos">
          <h2 id="t-avisos">Avisos</h2>
          <p class="estado-aviso ${activos ? 'activo' : ''}">${esc(estado)}</p>
          <p class="secundario">Te avisamos cuando a un alimento le quedan 3 días o menos. Si instalas NevSmart, también verás cuántos hay en el ícono.</p>
          <div class="botones">
            ${puedeCambiar ? `<button class="boton ${activos ? 'contorno' : ''}" data-accion="avisos">${activos ? 'Desactivar avisos' : 'Activar avisos'}</button>` : ''}
            ${activos ? '<button class="boton contorno" data-accion="probar">Enviar aviso de prueba</button>' : ''}
          </div>
        </section>

        <section class="bloque" aria-labelledby="t-datos">
          <h2 id="t-datos">Tus datos</h2>
          <p class="secundario">Todo se guarda solo en este dispositivo. Exporta una copia si vas a cambiar de equipo.</p>
          <div class="botones">
            <button class="boton contorno" data-accion="exportar">Exportar copia</button>
            <button class="boton contorno" data-accion="importar">Importar copia</button>
            <input type="file" id="archivo" accept="application/json,.json" hidden>
          </div>
          <div class="botones">
            <button class="boton contorno" data-accion="ejemplo">Cargar datos de ejemplo</button>
            <button class="boton peligro" data-accion="borrar">Borrar todo</button>
          </div>
        </section>

        <section class="bloque" aria-labelledby="t-acerca">
          <h2 id="t-acerca">Acerca de</h2>
          <p class="secundario">NevSmart ${esc(version)}. Las fechas estimadas son una guía: si un alimento huele, se ve o se siente raro, no lo comas.</p>
          <p><a href="privacidad.html" target="_blank" rel="noopener">Política de privacidad</a></p>
        </section>
      </div>
    `);
  }
}
