import { sumarDias } from '../../core/dates.js';

/** Vida (días) de comida cocinada según la zona. 0 = no recomendado. */
const VIDA_COCINADO = { refrigerador: 4, congelador: 60, despensa: 0 };

/** Factor por madurez; solo aplica a frutas y verduras. */
const FACTOR_MADUREZ = { verde: 1.3, punto: 1, maduro: 0.6 };

/** Fracción de vida que conserva un alimento cortado si el catálogo no indica 'abierto'. */
const FACTOR_CORTADO = 0.4;

export const LIMITES_FACTOR = { min: 0.4, max: 1.8 };

const EN_ZONA = { refrigerador: 'en el refrigerador', congelador: 'en el congelador', despensa: 'en la despensa' };
const TEXTO_MADUREZ = { verde: 'Como está verde, dura un poco más.', maduro: 'Como está muy maduro, dura menos.' };

const redondear2 = (n) => Math.round(n * 100) / 100;
const acotar = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * Calcula la vida útil de alimentos sin fecha impresa (frutas, verduras,
 * carnes frescas, sobras...) y aprende de la experiencia del usuario.
 *
 * vida = vida_base[zona] × estado × madurez × factor_personal
 *
 * Servicio puro: no depende del navegador, por eso se puede probar con Node.
 */
export class ShelfLifeService {
  /**
   * @param {object} p
   * @param {object|null} p.catalogo  Entrada del catálogo (o null si es un alimento libre)
   * @param {string} p.zona           'refrigerador' | 'congelador' | 'despensa'
   * @param {string} p.estado         'entero' | 'cortado' | 'cocinado'
   * @param {string|null} p.madurez   'verde' | 'punto' | 'maduro'
   * @param {number} p.factorPersonal Factor aprendido para este alimento (1 = sin ajuste)
   * @param {string} p.desde          Fecha ISO de ingreso
   * @returns {{ recomendado: boolean, dias: number|null, fecha: string|null, zonaSugerida: string|null, detalle: string[] }}
   */
  estimar({ catalogo, zona, estado = 'entero', madurez = null, factorPersonal = 1, desde }) {
    const detalle = [];
    let base;

    if (estado === 'cocinado') {
      base = VIDA_COCINADO[zona];
      detalle.push(`La comida cocinada dura unos ${base} días ${EN_ZONA[zona]}.`);
    } else if (!catalogo) {
      return { recomendado: true, dias: null, fecha: null, zonaSugerida: null, detalle: ['NevSmart no conoce este alimento. Escribe la fecha a mano.'] };
    } else {
      base = catalogo.vida?.[zona] ?? null;
      if (base === null) {
        return {
          recomendado: false, dias: null, fecha: null,
          zonaSugerida: this.mejorZona(catalogo),
          detalle: [`No conviene guardar ${catalogo.nombre.toLowerCase()} ${EN_ZONA[zona]}.`],
        };
      }
      detalle.push(`${catalogo.nombre}: unos ${base} días ${EN_ZONA[zona]}.`);

      if (estado === 'cortado' && zona !== 'congelador') {
        base = catalogo.abierto ?? Math.max(1, base * FACTOR_CORTADO);
        detalle.push(`Cortado o abierto dura menos: unos ${Math.round(base)} días.`);
      }
    }

    if (base === 0) {
      return { recomendado: false, dias: null, fecha: null, zonaSugerida: 'refrigerador', detalle: ['La comida cocinada debe ir al refrigerador antes de 2 horas.'] };
    }

    let dias = base;
    const esProduce = catalogo && ['fruta', 'verdura'].includes(catalogo.categoria);
    if (esProduce && madurez && estado !== 'cocinado' && zona !== 'congelador') {
      const f = FACTOR_MADUREZ[madurez] ?? 1;
      dias *= f;
      if (TEXTO_MADUREZ[madurez]) detalle.push(TEXTO_MADUREZ[madurez]);
    }

    if (factorPersonal !== 1) {
      dias *= factorPersonal;
      detalle.push(factorPersonal < 1 ? 'Te ha durado menos otras veces, así que restamos días.' : 'Te ha durado más otras veces, así que sumamos días.');
    }

    dias = Math.max(1, Math.round(dias));
    return { recomendado: true, dias, fecha: sumarDias(desde, dias), zonaSugerida: null, detalle };
  }

  /** La zona con mayor vida útil, excluyendo el congelador (es una decisión del usuario). */
  mejorZona(catalogo) {
    const opciones = ['refrigerador', 'despensa']
      .filter((z) => catalogo.vida?.[z])
      .sort((a, b) => catalogo.vida[b] - catalogo.vida[a]);
    return opciones[0] ?? (catalogo.vida?.congelador ? 'congelador' : null);
  }

  /**
   * Aprendizaje: compara la duración real con la estimada y ajusta
   * el factor personal de ese alimento con un suavizado del 50 %.
   * @returns {number} nuevo factor
   */
  aprender(factorActual, diasEstimados, diasReales) {
    if (!(diasEstimados > 0) || diasReales < 0) return factorActual;
    const ratio = acotar(diasReales / diasEstimados, 0.3, 2);
    const nuevo = factorActual * (1 + 0.5 * (ratio - 1));
    return redondear2(acotar(nuevo, LIMITES_FACTOR.min, LIMITES_FACTOR.max));
  }
}
