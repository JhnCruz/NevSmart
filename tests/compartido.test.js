import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nombreDesdeCompartido, nombreDesdeProtocolo } from '../src/core/compartido.js';

test('protocolo web+nevsmart', () => {
  assert.equal(nombreDesdeProtocolo('web+nevsmart://agregar/Queso%20fresco'), 'Queso fresco');
  assert.equal(nombreDesdeProtocolo('web+nevsmart://otra/cosa'), '');
  assert.equal(nombreDesdeProtocolo('https://ejemplo.com'), '');
});

test('texto compartido: primer renglón útil, sin viñetas ni enlaces', () => {
  assert.equal(nombreDesdeCompartido({ text: 'https://x.com\n- Leche deslactosada\n- Huevo' }), 'Leche deslactosada');
  assert.equal(nombreDesdeCompartido({ title: 'Aguacates', text: '' }), 'Aguacates');
  assert.equal(nombreDesdeCompartido({ title: 'https://x.com', url: 'https://x.com' }), '');
});

test('Acción de Windows: texto dentro del JSON de entidades', () => {
  const text = JSON.stringify([{ kind: 'Text', Text: 'Espinacas' }]);
  assert.equal(nombreDesdeCompartido({ url: 'web+nevsmart://agregar', text }), 'Espinacas');
  assert.equal(nombreDesdeCompartido({ url: 'web+nevsmart://agregar/Pan', text }), 'Pan');
});
