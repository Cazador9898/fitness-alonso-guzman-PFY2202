/** Compilación GitHub Pages compatible con Windows, macOS y Linux. */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const outcome = spawnSync(process.execPath, [vite, 'build'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_GITHUB_PAGES: 'true', GITHUB_REPOSITORY: process.env.GITHUB_REPOSITORY || 'Cazador9898/fitness-alonso-guzman-PFY2202' },
});
if (outcome.error) console.error('No se pudo iniciar Vite:', outcome.error.message);
process.exit(outcome.status ?? 1);
