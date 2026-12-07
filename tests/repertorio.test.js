const test = require('node:test');
const assert = require('node:assert/strict');
const { verificarUsoRecente, validarRepertorio, formatarRoteiroWhatsApp } = require('../src/services/repertorioService');
const { createServer } = require('../src/server');

test('Unitário: detecta cântico tocado nos últimos 14 dias (RF05)', () => {
  const res = verificarUsoRecente('2026-12-07T19:00:00Z', '2026-12-14T19:00:00Z');
  assert.equal(res.recente, true);
  assert.equal(res.dias, 7);
});

test('Unitário: bloqueia repertório com momentos obrigatórios faltantes (RF04)', () => {
  const res = validarRepertorio([{ momento: 'ENTRADA', titulo: 'Vem, Senhor Jesus', tom: 'G' }]);
  assert.equal(res.valido, false);
  assert.match(res.erro, /SALMO/);
});

test('Integração: GET /api/escalas retorna lista de celebrações da paróquia', async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;

  const response = await fetch(`http://127.0.0.1:${port}/api/escalas`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(data.escalas));
  assert.equal(data.escalas[1].ministerio, 'Jovem Cristo Rei');
  server.close();
});
