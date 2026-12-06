// Pruebas de la lógica de negocio pura. Ejecutar con:  node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { ShelfLifeService } from '../src/models/services/ShelfLifeService.js';
import { RecipeMatcher } from '../src/models/services/RecipeMatcher.js';
import { sumarDias, diferenciaDias, textoDiasRestantes } from '../src/core/dates.js';

const catalogo = JSON.parse(readFileSync(new URL('../data/alimentos.json', import.meta.url))).alimentos;
const recetas = JSON.parse(readFileSync(new URL('../data/recetas.json', import.meta.url))).recetas;
const porId = Object.fromEntries(catalogo.map((a) => [a.id, a]));
const svc = new ShelfLifeService();
const HOY = '2026-12-04';

test('fechas: sumar y restar días cruzando mes y año', () => {
  assert.equal(sumarDias('2026-12-30', 3), '2027-01-02');
  assert.equal(diferenciaDias('2026-12-30', '2027-01-02'), 3);
  assert.equal(textoDiasRestantes(0), 'vence hoy');
  assert.equal(textoDiasRestantes(-2), 'venció hace 2 días');
});

test('vida útil base: fresas en refrigerador', () => {
  const r = svc.estimar({ catalogo: porId.fresa, zona: 'refrigerador', desde: HOY });
  assert.equal(r.recomendado, true);
  assert.equal(r.dias, 4);
  assert.equal(r.fecha, '2026-12-08');
});

test('madurez acorta o alarga la vida de frutas', () => {
  const maduro = svc.estimar({ catalogo: porId.platano, zona: 'despensa', madurez: 'maduro', desde: HOY });
  const verde = svc.estimar({ catalogo: porId.platano, zona: 'despensa', madurez: 'verde', desde: HOY });
  assert.equal(maduro.dias, 3);
  assert.equal(verde.dias, 7);
});

test('cortado usa los días de "abierto" del catálogo', () => {
  const r = svc.estimar({ catalogo: porId.aguacate, zona: 'refrigerador', estado: 'cortado', desde: HOY });
  assert.equal(r.dias, 1);
});

test('cocinado: 4 días en refrigerador y no recomendado en despensa', () => {
  assert.equal(svc.estimar({ catalogo: porId.pollo, zona: 'refrigerador', estado: 'cocinado', desde: HOY }).dias, 4);
  assert.equal(svc.estimar({ catalogo: porId.pollo, zona: 'despensa', estado: 'cocinado', desde: HOY }).recomendado, false);
});

test('zona no apta sugiere una alternativa', () => {
  const r = svc.estimar({ catalogo: porId.papa, zona: 'refrigerador', desde: HOY });
  assert.equal(r.recomendado, false);
  assert.equal(r.zonaSugerida, 'despensa');
});

test('el factor personal se aplica y el aprendizaje es suave y acotado', () => {
  const r = svc.estimar({ catalogo: porId.fresa, zona: 'refrigerador', factorPersonal: 0.5, desde: HOY });
  assert.equal(r.dias, 2);
  // Duró 2 de 4 días estimados -> ratio 0.5 -> factor 1 * (1 + 0.5 * -0.5) = 0.75
  assert.equal(svc.aprender(1, 4, 2), 0.75);
  // Nunca baja del mínimo
  assert.equal(svc.aprender(0.4, 10, 0), 0.4);
  // Duró más de lo esperado -> sube
  assert.ok(svc.aprender(1, 4, 8) > 1);
});

test('todas las recetas usan ingredientes que existen en el catálogo', () => {
  for (const r of recetas) {
    for (const ing of r.ingredientes) assert.ok(porId[ing.id], `${r.id} usa '${ing.id}' que no existe`);
  }
});

test('las recetas priorizan ingredientes urgentes', () => {
  const m = new RecipeMatcher();
  const inventario = [
    { catalogoId: 'platano', nivel: 'urgente' },
    { catalogoId: 'leche', nivel: 'fresco' },
    { catalogoId: 'huevo', nivel: 'fresco' },
    { catalogoId: 'jitomate', nivel: 'fresco' },
  ];
  const res = m.sugerir(recetas, inventario);
  assert.equal(res[0].receta.id, 'licuado-platano');
  assert.equal(res[0].lista, 'lista');
  assert.deepEqual(res[0].urgentes, ['platano']);
});

test('los alimentos vencidos no cuentan para recetas', () => {
  const m = new RecipeMatcher();
  const res = m.sugerir(recetas, [{ catalogoId: 'platano', nivel: 'vencido' }]);
  assert.equal(res.length, 0);
});

test('recetas flexibles exigen el mínimo de opcionales', () => {
  const m = new RecipeMatcher();
  const agua = recetas.find((r) => r.id === 'agua-fresca');
  const sinFruta = m.evaluar(agua, new Map([['limon', 'fresco']]));
  assert.equal(sinFruta.lista, 'casi');
  const conFruta = m.evaluar(agua, new Map([['limon', 'fresco'], ['sandia', 'pronto']]));
  assert.equal(conFruta.lista, 'lista');
});
