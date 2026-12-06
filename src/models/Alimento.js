import { diferenciaDias, hoyISO } from '../core/dates.js';

export const ZONAS = {
  refrigerador: { nombre: 'Refrigerador', icono: '❄️' },
  congelador: { nombre: 'Congelador', icono: '🧊' },
  despensa: { nombre: 'Despensa', icono: '🗄️' },
};

export const ESTADOS = {
  entero: 'Entero / cerrado',
  cortado: 'Cortado / abierto',
  cocinado: 'Cocinado',
};

export const MADUREZ = {
  verde: 'Verde',
  punto: 'En su punto',
  maduro: 'Muy maduro',
};

export const TIPOS_FECHA = {
  caducidad: 'Caducidad (etiqueta)',
  preferente: 'Consumo preferente (etiqueta)',
  estimada: 'Estimada por NevSmart',
};

export const CATEGORIAS = {
  fruta: 'Frutas', verdura: 'Verduras', lacteo: 'Lácteos', huevo: 'Huevos',
  carne: 'Carnes', pescado: 'Pescados y mariscos', panaderia: 'Pan y tortillas',
  preparado: 'Comida preparada', despensa: 'Despensa', bebida: 'Bebidas', otros: 'Otros',
};

/** Umbrales del semáforo (en días restantes). */
export const UMBRALES = { urgente: 1, pronto: 3 };

/**
 * Entidad Alimento: un producto concreto dentro de la nevera.
 * Es un objeto de datos con reglas propias; no sabe nada de la base de datos ni de la interfaz.
 */
export class Alimento {
  constructor(datos = {}) {
    this.id = datos.id ?? crypto.randomUUID();
    this.nombre = (datos.nombre ?? '').trim();
    this.catalogoId = datos.catalogoId ?? null;
    this.icono = datos.icono ?? '🍽️';
    this.categoria = datos.categoria ?? 'otros';
    this.zona = datos.zona ?? 'refrigerador';
    this.cantidad = Number(datos.cantidad ?? 1);
    this.unidad = datos.unidad ?? 'pza';
    this.estado = datos.estado ?? 'entero';
    this.madurez = datos.madurez ?? null;
    this.tipoFecha = datos.tipoFecha ?? 'estimada';
    this.fechaIngreso = datos.fechaIngreso ?? hoyISO();
    this.fechaLimite = datos.fechaLimite ?? null;
    this.diasEstimados = datos.diasEstimados ?? null; // solo si tipoFecha === 'estimada'
    this.notas = datos.notas ?? '';
  }

  /** Devuelve los errores de validación (vacío si es válido). */
  validar() {
    const errores = [];
    if (!this.nombre) errores.push('El nombre es obligatorio.');
    if (!(this.cantidad > 0)) errores.push('La cantidad debe ser mayor que cero.');
    if (!ZONAS[this.zona]) errores.push('Zona no válida.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(this.fechaLimite ?? '')) errores.push('Falta la fecha límite.');
    else if (this.fechaLimite < this.fechaIngreso && this.tipoFecha === 'estimada') {
      errores.push('La fecha límite no puede ser anterior a la de ingreso.');
    }
    return errores;
  }

  diasRestantes(hoy = hoyISO()) {
    return diferenciaDias(hoy, this.fechaLimite);
  }

  /** Nivel del semáforo: 'vencido' | 'urgente' | 'pronto' | 'fresco'. */
  nivel(hoy = hoyISO()) {
    const d = this.diasRestantes(hoy);
    if (d < 0) return 'vencido';
    if (d <= UMBRALES.urgente) return 'urgente';
    if (d <= UMBRALES.pronto) return 'pronto';
    return 'fresco';
  }

  /** Objeto plano para guardar en IndexedDB o exportar. */
  aJSON() {
    return { ...this };
  }
}
