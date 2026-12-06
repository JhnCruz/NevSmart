import { esc } from '../core/dom.js';
import { formatoCorto, textoDiasRestantes } from '../core/dates.js';
import { ZONAS } from '../models/Alimento.js';
import { enumerar } from '../core/texto.js';

/** Fragmentos de interfaz compartidos por varias vistas. */

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/**
 * El "sello" de fecha: lo que le queda al alimento, en grande.
 * Hoy / Mañana / 3 días / 26 dic / Venció.
 */
export function sello(a) {
  const d = a.dias;
  let grande, chico = '', palabra = false;
  if (d < 0) { grande = 'Venció'; chico = d === -1 ? 'ayer' : `hace ${-d} días`; palabra = true; }
  else if (d === 0) { grande = 'Hoy'; palabra = true; }
  else if (d === 1) { grande = 'Mañana'; palabra = true; }
  else if (d < 14) { grande = String(d); chico = 'días'; }
  else {
    const [, m, dia] = a.fechaLimite.split('-').map(Number);
    grande = String(dia); chico = MESES[m - 1];
  }
  return `<span class="sello ${a.nivel}${palabra ? ' palabra' : ''}" aria-hidden="true"><b>${esc(grande)}</b>${chico ? `<small>${esc(chico)}</small>` : ''}</span>`;
}

export function formatoCantidad(cantidad, unidad) {
  const n = Number.isInteger(cantidad) ? cantidad : Number(cantidad).toFixed(1);
  return `${n} ${unidad}`;
}

/** Renglón de un alimento. En pantallas anchas muestra columnas. */
export function renglonAlimento(a) {
  const zona = ZONAS[a.zona].nombre;
  const cantidad = formatoCantidad(a.cantidad, a.unidad);
  const fecha = `${formatoCorto(a.fechaLimite)}${a.tipoFecha === 'estimada' ? ' (estimada)' : ''}`;
  const lectura = a.tipoFecha === 'preferente' && a.nivel === 'vencido' ? 'pasó su fecha preferente' : textoDiasRestantes(a.dias);
  return `
    <li>
      <button class="renglon" data-id="${esc(a.id)}" aria-label="${esc(`${a.nombre}, ${lectura}`)}">
        ${sello(a)}
        <span>
          <span class="nombre">${esc(a.nombre)}</span><br>
          <span class="detalle">${esc(cantidad)}, ${esc(zona.toLowerCase())}</span>
        </span>
        <span class="col">${esc(cantidad)}</span>
        <span class="col lugar"><span class="etiqueta-zona ${esc(a.zona)}">${esc(zona)}</span></span>
        <span class="col">${esc(fecha)}</span>
      </button>
    </li>`;
}

export function listaAlimentos(alimentos, { columnas = false } = {}) {
  return `
    <div class="fichas${columnas ? ' tabla' : ''}">
      ${columnas ? '<div class="encabezado-columnas" aria-hidden="true"><span>Vence</span><span>Alimento</span><span>Cantidad</span><span>Lugar</span><span>Usar antes del</span></div>' : ''}
      <ul class="renglones">${alimentos.map(renglonAlimento).join('')}</ul>
    </div>`;
}

export function estadoVacio({ titulo, texto, acciones = '' }) {
  return `
    <div class="vacio">
      <h2>${esc(titulo)}</h2>
      <p class="secundario">${esc(texto)}</p>
      ${acciones ? `<div class="acciones">${acciones}</div>` : ''}
    </div>`;
}


/** Renglón de una sugerencia de receta. */
export function renglonReceta(s, nombreDe) {
  const r = s.receta;
  const nombres = (ids) => ids.map((id) => nombreDe(id).toLowerCase());
  const usa = s.urgentes.length ? `<span class="usa">Aprovecha ${esc(enumerar(nombres(s.urgentes)))}.</span> ` : '';

  let falta;
  if (!s.faltan.length && !s.faltanFlexibles) falta = '<span class="completa">Tienes todo.</span>';
  else {
    const partes = nombres(s.faltan);
    if (s.faltanFlexibles) partes.push(s.faltanFlexibles === 1 ? 'un ingrediente más a elegir' : `${s.faltanFlexibles} ingredientes más a elegir`);
    falta = `Te falta ${esc(enumerar(partes))}.`;
  }

  return `
    <li>
      <a href="#/receta/${esc(r.id)}">
        <h3>${esc(r.nombre)}</h3>
        <span class="tiempo">${r.tiempo} min</span>
        <p>${usa}${falta}</p>
      </a>
    </li>`;
}

export function listaRecetas(sugerencias, nombreDe) {
  return `<ul class="lista-recetas">${sugerencias.map((s) => renglonReceta(s, nombreDe)).join('')}</ul>`;
}
