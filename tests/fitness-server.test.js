import test from 'node:test';
import assert from 'node:assert/strict';
import { createMockApiServer } from '../server/mock-api.mjs';
import { readFileSync } from 'node:fs';

let server;
let url;
test.before(async () => {
  server = createMockApiServer();
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  url = `http://127.0.0.1:${server.address().port}`;
});
test.after(async () => { if (server) await new Promise(resolve => server.close(resolve)); });

test('Fitness REST responde con 10 entrenamientos válidos', async () => {
  const response = await fetch(url+'/api/entrenamientos');
  assert.equal(response.status,200);
  const data = await response.json();
  assert.equal(data.data.length,10);
  assert.ok(data.data.every(item => item.id && item.titulo && item.duracion > 0 && item.categoria));
});
test('Fitness REST filtra por categoría, búsqueda y ID; maneja 404', async () => {
  const filtered = await (await fetch(url+'/api/entrenamientos?categoria=Fuerza')).json();
  assert.ok(filtered.data.length > 0);
  assert.ok(filtered.data.every(item => item.categoria === 'Fuerza'));
  const text = await (await fetch(url+'/api/entrenamientos?q=cardio')).json();
  assert.ok(text.data.some(item => item.id === 'cardio-express'));
  const one = await (await fetch(url+'/api/entrenamientos/cardio-express')).json();
  assert.equal(one.data.titulo, 'Cardio Express');
  const missing = await fetch(url+'/api/entrenamientos/no-existe');
  assert.equal(missing.status, 404);
});
test('JSON de GitHub Pages conserva detalles completos y coherentes', () => {
  const list = JSON.parse(readFileSync(new URL('../public/mock/entrenamientos.json', import.meta.url),'utf8'));
  const detail = JSON.parse(readFileSync(new URL('../public/mock/detalles-entrenamientos.json', import.meta.url),'utf8'));
  assert.equal(list.data.length, detail.data.length);
  assert.ok(list.data.every(item => detail.data.some(d => d.id === item.id && d.ejercicios.length >= 3)));
  assert.ok(detail.data.every(item => item.ejercicios.every(x => x.id && x.repeticiones && x.series && x.calorias > 0)));
});
