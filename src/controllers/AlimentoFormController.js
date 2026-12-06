import { Controller } from './Controller.js';
import { hoyISO, diferenciaDias } from '../core/dates.js';
import { normalizar } from '../core/texto.js';
import { toast } from '../core/dom.js';

const ICONO_GENERICO = '🍽️';

export class AlimentoFormController extends Controller {
  #id = null;
  #catalogo = null; // entrada del catálogo vinculada al formulario

  mostrar({ id, nombre } = {}) {
    const existente = id ? this.model.obtener(id) : null;
    if (id && !existente) return this.router.ir('#/inventario');

    this.#id = existente?.id ?? null;
    this.#catalogo = existente?.catalogoId ? this.model.catalogo.alimento(existente.catalogoId) : null;

    const datos = existente?.aJSON() ?? {
      nombre: '', cantidad: 1, unidad: 'pza', zona: 'refrigerador', estado: 'entero',
      madurez: null, tipoFecha: 'estimada', fechaIngreso: hoyISO(), fechaLimite: null, notas: '',
    };

    this.view.montar(this.raiz, {
      alEscribirNombre: (t) => this.#escribirNombre(t),
      alElegirCatalogo: (catId) => this.#elegirCatalogo(catId),
      alSugerirZona: (zona) => { this.view.marcarZona(zona); this.#recalcular(this.view.leer()); },
      alCambiar: (d) => this.#recalcular(d),
      alGuardar: (d) => this.#guardar(d),
    });
    this.view.render({ modo: existente ? 'editar' : 'nuevo', datos, mostrarMadurez: this.#esProduce() });
    if (existente) this.#recalcular(this.view.leer());
    else {
      if (nombre) {
        this.view.$('#nombre').value = nombre;
        this.#escribirNombre(nombre);
      }
      this.view.$('#nombre').focus();
    }
  }

  // El formulario no se repinta con cambios externos para no perder lo escrito.
  refrescar() {}

  #escribirNombre(texto) {
    if (this.#catalogo && normalizar(texto) !== normalizar(this.#catalogo.nombre)) {
      this.#catalogo = null;
      this.view.desvincularCatalogo();
    }
    this.view.mostrarSugerencias(this.#catalogo ? [] : this.model.catalogo.buscar(texto, 6));
  }

  #elegirCatalogo(id) {
    const c = this.model.catalogo.alimento(id);
    if (!c) return;
    this.#catalogo = c;
    this.view.aplicarCatalogo({
      nombre: c.nombre,
      icono: c.icono,
      unidad: c.unidad,
      zona: c.zona,
      tipoFecha: c.perecedero ? 'estimada' : 'caducidad',
      mostrarMadurez: this.#esProduce(),
    });
    this.#recalcular(this.view.leer());
  }

  #recalcular(datos) {
    const sinNada = !this.#catalogo && datos.estado !== 'cocinado';
    if (sinNada && datos.tipoFecha !== 'estimada') return this.view.mostrarEstimacion(null, datos.tipoFecha);
    const est = this.model.estimar({ ...datos, catalogoId: this.#catalogo?.id ?? null });
    this.view.mostrarEstimacion(est, datos.tipoFecha);
  }

  async #guardar(datos) {
    // Enlaza con el catálogo si el nombre escrito coincide exactamente.
    if (!this.#catalogo) this.#catalogo = this.model.catalogo.porNombre(datos.nombre);

    const c = this.#catalogo;
    const estimada = datos.tipoFecha === 'estimada';
    const resultado = await this.model.guardar({
      ...datos,
      id: this.#id ?? undefined,
      catalogoId: c?.id ?? null,
      icono: c?.icono ?? ICONO_GENERICO,
      categoria: c?.categoria ?? 'otros',
      diasEstimados: estimada && datos.fechaLimite ? diferenciaDias(datos.fechaIngreso, datos.fechaLimite) : null,
    });

    if (!resultado.ok) return this.view.mostrarErrores(resultado.errores);

    if (this.#id) {
      toast('Cambios guardados.');
      this.router.ir('#/inventario');
    } else {
      toast(`Se guardó ${resultado.alimento.nombre.toLowerCase()}.`, { texto: 'Agregar otro', fn: () => this.router.ir('#/agregar') });
      this.router.ir('#/inventario');
    }
  }

  #esProduce() {
    return Boolean(this.#catalogo && ['fruta', 'verdura'].includes(this.#catalogo.categoria));
  }
}
