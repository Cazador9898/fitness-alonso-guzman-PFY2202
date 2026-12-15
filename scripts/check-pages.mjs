/** Verificación del artefacto estático que se entregará a GitHub Pages. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'fitness-alonso-guzman-PFY2202';
const required = ['index.html','mock/entrenamientos.json','mock/detalles-entrenamientos.json','favicon.svg'];
for (const filename of required) {
  const p = fileURLToPath(new URL(filename, new URL('../dist/', import.meta.url)));
  if (!existsSync(p)) throw new Error(`Falta ${filename} en dist; publicación cancelada.`);
}
const html = readFileSync(new URL('../dist/index.html', import.meta.url),'utf8');
if (!html.includes(`/${repo}/assets/`)) throw new Error(`La base de Vite no coincide con el repositorio ${repo}.`);
if (readdirSync(new URL('../dist/assets/', import.meta.url)).length < 2) throw new Error('No se generaron los bundles JS y CSS.');
const list = JSON.parse(readFileSync(new URL('../dist/mock/entrenamientos.json', import.meta.url),'utf8'));
const details = JSON.parse(readFileSync(new URL('../dist/mock/detalles-entrenamientos.json', import.meta.url),'utf8'));
if (!list.data?.length || !details.data?.length || list.data.length !== details.data.length) throw new Error('Los datos de entrenamiento no están completos.');
console.log(`Sitio listo para Pages: base /${repo}/, ${list.data.length} entrenamientos y detalles disponibles.`);
