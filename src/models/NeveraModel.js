import { EventBus } from '../core/EventBus.js';
import { diferenciaDias, hoyISO, sumarDias } from '../core/dates.js';
import { Alimento } from './Alimento.js';

/**
 * Modelo principal de NevSmart: estado del inventario y reglas de negocio.
 * Orquesta repositorios y servicios, y emite 'cambio' cuando el estado cambia
 * (patrón Observer). No conoce el DOM ni a los controladores.
 */
export class NeveraModel extends EventBus {
  #alimentos = [];
  #factores = {};

  constructor({ alimentoRepo, historialRepo, ajustesRepo, catalogo, shelfLife, recetas, alertas }) {
    super();
    this.alimentoRepo = alimentoRepo;
    this.historialRepo = historialRepo;
    this.ajustesRepo = ajustesRepo;
    this.catalogo = catalogo;
    this.shelfLife = shelfLife;
    this.recetas = recetas;
    this.alertas = alertas;
  }

  async cargar() {
    await this.catalogo.cargar();
    this.#alimentos = await this.alimentoRepo.todos();
    this.#factores = await this.ajustesRepo.leer('factores', {});
    this.#notificar();
  }

  // ---------- Consultas ----------

  get alimentos() {
    return [...this.#alimentos].sort((a, b) => a.fechaLimite.localeCompare(b.fechaLimite));
  }

  obtener(id) {
    return this.#alimentos.find((a) => a.id === id) ?? null;
  }

  factorPersonal(catalogoId) {
    return this.#factores[catalogoId] ?? 1;
  }

  /** Estimación de vida útil para el formulario (vista previa en vivo). */
  estimar({ catalogoId, zona, estado, madurez, fechaIngreso }) {
    const catalogo = catalogoId ? this.catalogo.alimento(catalogoId) : null;
    return this.shelfLife.estimar({
      catalogo, zona, estado, madurez,
      factorPersonal: this.factorPersonal(catalogoId),
      desde: fechaIngreso ?? hoyISO(),
    });
  }

  resumen(hoy = hoyISO()) {
    const grupos = this.alertas.clasificar(this.#alimentos, hoy);
    return {
      grupos,
      texto: this.alertas.resumen(grupos),
      porUsar: grupos.urgente.length + grupos.pronto.length,
      total: this.#alimentos.length,
    };
  }

  sugerirRecetas(hoy = hoyISO()) {
    const inventario = this.#alimentos.map((a) => ({ catalogoId: a.catalogoId, nombre: a.nombre, nivel: a.nivel(hoy) }));
    return this.recetas.sugerir(this.catalogo.recetas, inventario);
  }

  async estadisticasMes(hoy = hoyISO()) {
    const mes = hoy.slice(0, 7);
    const registros = (await this.historialRepo.todos()).filter((r) => r.fechaSalida.startsWith(mes));
    const consumidos = registros.filter((r) => r.motivo === 'consumido').length;
    const perdidos = registros.filter((r) => r.motivo === 'echado-a-perder').length;
    const total = consumidos + perdidos;
    return { consumidos, perdidos, aprovechamiento: total ? Math.round((consumidos / total) * 100) : null };
  }

  // ---------- Comandos ----------

  /** Crea o actualiza un alimento. Devuelve { ok, errores, alimento }. */
  async guardar(datos, { notificar = true } = {}) {
    const alimento = new Alimento(datos);
    const errores = alimento.validar();
    if (errores.length) return { ok: false, errores };

    await this.alimentoRepo.guardar(alimento);
    const i = this.#alimentos.findIndex((a) => a.id === alimento.id);
    if (i >= 0) this.#alimentos[i] = alimento;
    else this.#alimentos.push(alimento);
    if (notificar) this.#notificar();
    return { ok: true, errores: [], alimento };
  }

  /**
   * Saca un alimento de la nevera. Si su fecha era estimada, NevSmart aprende
   * de cuánto duró realmente. Devuelve datos para poder deshacer.
   */
  async retirar(id, motivo, hoy = hoyISO()) {
    const alimento = this.obtener(id);
    if (!alimento) return null;

    const historialId = await this.historialRepo.registrar({ alimento, motivo, fechaSalida: hoy });
    await this.alimentoRepo.eliminar(id);
    this.#alimentos = this.#alimentos.filter((a) => a.id !== id);

    const aprendizaje = await this.#aprender(alimento, motivo, hoy);
    this.#notificar();
    return { alimento, historialId, aprendizaje };
  }

  /** Revierte un retiro (botón "Deshacer"). */
  async deshacerRetiro({ alimento, historialId, aprendizaje }) {
    await this.historialRepo.eliminar(historialId);
    if (aprendizaje) {
      this.#factores[alimento.catalogoId] = aprendizaje.anterior;
      await this.ajustesRepo.escribir('factores', this.#factores);
    }
    await this.guardar(alimento.aJSON());
  }

  /** Cambia de zona (p. ej. congelar) recalculando la fecha si es estimada o si se congela. */
  async mover(id, zona, hoy = hoyISO()) {
    const alimento = this.obtener(id);
    if (!alimento || alimento.zona === zona) return null;
    const datos = { ...alimento.aJSON(), zona };

    if (alimento.tipoFecha === 'estimada' || zona === 'congelador') {
      const est = this.estimar({ catalogoId: alimento.catalogoId, zona, estado: alimento.estado, madurez: alimento.madurez, fechaIngreso: hoy });
      if (est.recomendado && est.dias) {
        datos.tipoFecha = 'estimada';
        datos.fechaIngreso = hoy;
        datos.fechaLimite = est.fecha;
        datos.diasEstimados = est.dias;
      }
    }
    return this.guardar(datos);
  }

  async leerAjuste(clave, porDefecto) {
    return this.ajustesRepo.leer(clave, porDefecto);
  }

  async escribirAjuste(clave, valor) {
    await this.ajustesRepo.escribir(clave, valor);
    this.#notificar();
  }

  async exportar() {
    return {
      app: 'NevSmart',
      version: 1,
      exportado: new Date().toISOString(),
      alimentos: this.#alimentos.map((a) => a.aJSON()),
      historial: await this.historialRepo.todos(),
      ajustes: await this.ajustesRepo.todos(),
    };
  }

  async importar(respaldo) {
    if (respaldo?.app !== 'NevSmart' || !Array.isArray(respaldo.alimentos)) {
      throw new Error('Ese archivo no es una copia de NevSmart.');
    }
    await this.borrarTodo({ silencioso: true });
    for (const a of respaldo.alimentos) await this.alimentoRepo.guardar(new Alimento(a));
    for (const h of respaldo.historial ?? []) await this.historialRepo.importar(h);
    for (const { clave, valor } of respaldo.ajustes ?? []) await this.ajustesRepo.escribir(clave, valor);
    this.#alimentos = await this.alimentoRepo.todos();
    this.#factores = await this.ajustesRepo.leer('factores', {});
    this.#notificar();
  }

  async borrarTodo({ silencioso = false } = {}) {
    await Promise.all([this.alimentoRepo.vaciar(), this.historialRepo.vaciar(), this.ajustesRepo.vaciar()]);
    this.#alimentos = [];
    this.#factores = {};
    if (!silencioso) this.#notificar();
  }

  /**
   * Carga los datos de ejemplo de data/ejemplo.json. Las fechas son relativas
   * a hoy, así que siempre se ve un inventario "vivo". El historial de ejemplo
   * solo se agrega si todavía no hay historial.
   */
  async cargarEjemplo(hoy = hoyISO()) {
    const ejemplo = await this.catalogo.cargarEjemplo();

    for (const e of ejemplo.alimentos) {
      const c = this.catalogo.alimento(e.id);
      if (!c) continue;
      const estado = e.estado ?? 'entero';
      const fechaIngreso = sumarDias(hoy, -(e.hace ?? 0));
      const tipoFecha = e.tipoFecha ?? (c.perecedero || estado === 'cocinado' ? 'estimada' : 'caducidad');
      let fechaLimite;
      let diasEstimados = null;
      if (e.fechaEn !== undefined) {
        fechaLimite = sumarDias(hoy, e.fechaEn);
      } else {
        const est = this.estimar({ catalogoId: e.id, zona: e.zona, estado, madurez: e.madurez ?? null, fechaIngreso });
        fechaLimite = est.fecha;
        if (tipoFecha === 'estimada') diasEstimados = est.dias;
      }
      await this.guardar({
        nombre: c.nombre, catalogoId: c.id, icono: c.icono, categoria: c.categoria,
        zona: e.zona, cantidad: e.cantidad ?? 1, unidad: c.unidad,
        estado, madurez: e.madurez ?? null, tipoFecha, fechaIngreso, fechaLimite, diasEstimados,
        notas: e.notas ?? '',
      }, { notificar: false });
    }

    if ((await this.historialRepo.todos()).length === 0) {
      for (const h of ejemplo.historial ?? []) {
        const c = this.catalogo.alimento(h.id);
        if (!c) continue;
        const fechaSalida = sumarDias(hoy, -(h.hace ?? 0));
        // Solo cuenta para "este mes" si cae dentro del mes actual.
        if (fechaSalida.slice(0, 7) !== hoy.slice(0, 7)) continue;
        await this.historialRepo.importar({
          id: crypto.randomUUID(), alimentoId: null, nombre: c.nombre, catalogoId: c.id,
          categoria: c.categoria, motivo: h.motivo, fechaIngreso: fechaSalida, fechaSalida,
        });
      }
    }
    this.#notificar();
  }

  // ---------- Internos ----------

  async #aprender(alimento, motivo, hoy) {
    const { catalogoId, diasEstimados, tipoFecha } = alimento;
    if (tipoFecha !== 'estimada' || !catalogoId || !diasEstimados) return null;
    const diasReales = diferenciaDias(alimento.fechaIngreso, hoy);
    const seAcorto = motivo === 'echado-a-perder' && diasReales < diasEstimados;
    const seAlargo = motivo === 'consumido' && diasReales > diasEstimados;
    if (!seAcorto && !seAlargo) return null;

    const anterior = this.factorPersonal(catalogoId);
    const nuevo = this.shelfLife.aprender(anterior, diasEstimados, diasReales);
    if (nuevo === anterior) return null;
    this.#factores[catalogoId] = nuevo;
    await this.ajustesRepo.escribir('factores', this.#factores);
    return { anterior, nuevo, direccion: seAcorto ? 'menos' : 'mas' };
  }

  #notificar() {
    this.emit('cambio', this.resumen());
    this.alertas.actualizarBadge(this.resumen().porUsar);
  }
}
