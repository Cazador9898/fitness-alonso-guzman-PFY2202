/** Sincroniza JSON estáticos para el alojamiento en GitHub Pages. */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const catalog = JSON.parse(readFileSync(new URL('../server/data/catalogo.json', import.meta.url), 'utf8'));
const travelData = JSON.parse(readFileSync(new URL('../server/data/viajes.json', import.meta.url), 'utf8'));
const fitnessData = JSON.parse(readFileSync(new URL('../server/data/fitness.json', import.meta.url), 'utf8'));
const dir = new URL('../public/mock/', import.meta.url);
mkdirSync(dir, { recursive: true });
const results = [
  ['categorias.json', catalog.categorias],
  ['libros.json', catalog.libros],
  ['destinos.json', travelData.destinos],
  ['entrenamientos.json', fitnessData.entrenamientos],
];
for (const [file, data] of results) {
  writeFileSync(new URL(file, dir), JSON.stringify({ data, total: data.length }, null, 2) + '\n');
}
// Este JSON es una copia del resultado de consultas GraphQL para el modo Pages.
// GraphQL real solo está disponible al ejecutar Node localmente.
writeFileSync(new URL('opciones-viaje.json', dir), JSON.stringify({
  data: { vuelos: travelData.vuelos, hoteles: travelData.hoteles },
  aviso: 'Vista de demostración estática. El endpoint GraphQL se ejecuta con npm run dev.',
}, null, 2) + '\n');
writeFileSync(new URL('detalles-entrenamientos.json', dir), JSON.stringify({
  data: fitnessData.detalles,
  aviso: 'Snapshot GraphQL para GitHub Pages. GraphQL real disponible localmente mediante POST /graphql.',
}, null, 2) + '\n');
console.log('Copias JSON REST y GraphQL para viajes, libros y fitness sincronizadas para Pages.');
