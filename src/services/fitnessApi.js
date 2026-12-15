/** Integración REST/GraphQL de entrenamientos.
 * Local: REST /api/entrenamientos y GraphQL POST /graphql (servidor Node mock).
 * GitHub Pages: archivos JSON precalculados. Pages NO ejecuta el backend.
 */
import { runtimeEnv } from '../config/runtimeEnv.js';
export const isFitnessStaticPreview = runtimeEnv.VITE_GITHUB_PAGES === 'true';
const base = runtimeEnv.BASE_URL || '/';
const workoutsUrl = isFitnessStaticPreview ? `${base}mock/entrenamientos.json` : '/api/entrenamientos';
const detailSnapshotUrl = `${base}mock/detalles-entrenamientos.json`;

export const WORKOUT_QUERY = `
query DetalleEntrenamiento($id: ID!) {
  entrenamiento(id: $id) {
    id titulo duracion categoria nivel emoji color resumen equipamiento
    descripcion caloriasQuemadas
    ejercicios { id nombre repeticiones series descanso calorias }
  }
}`;

export class FitnessApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = 'FitnessApiError';
    this.status = status;
  }
}

const cache = new Map();
const pending = new Map();
const MAX_AGE = 120000;

export function resetFitnessApiCache() {
  cache.clear();
  pending.clear();
}

async function getJson(url, { fetcher = fetch, body, timeoutMs = 8000 } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher(url, {
      method: body ? 'POST' : 'GET',
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });
    let payload;
    try { payload = await response.json(); }
    catch { throw new FitnessApiError('La API devolvió una respuesta JSON inválida.', response.status); }
    if (!response.ok) {
      throw new FitnessApiError(`Error HTTP ${response.status}: ${payload.error || payload.errors?.[0]?.message || 'No se pudo completar la solicitud.'}`, response.status);
    }
    return payload;
  } catch (error) {
    if (error instanceof FitnessApiError) throw error;
    if (error?.name === 'AbortError') throw new FitnessApiError('La consulta demoró demasiado. Vuelve a intentarlo.');
    throw new FitnessApiError('No se pudo conectar con el servidor de prueba. Ejecuta npm run dev o reintenta la consulta.');
  } finally {
    clearTimeout(timeout);
  }
}

async function cached(key, loader, force = false) {
  const now = Date.now();
  if (!force && cache.get(key)?.until > now) return cache.get(key).data;
  if (pending.has(key)) return pending.get(key);
  const job = loader();
  pending.set(key, job);
  try {
    const data = await job;
    cache.set(key, { data, until: Date.now() + MAX_AGE });
    return data;
  } finally {
    if (pending.get(key) === job) pending.delete(key);
  }
}

export function getWorkouts({ force = false, fetcher = fetch } = {}) {
  return cached('workouts', async () => {
    const result = await getJson(workoutsUrl, { fetcher });
    if (!Array.isArray(result.data)) throw new FitnessApiError('La API REST no devolvió una lista de entrenamientos válida.');
    return result.data;
  }, force);
}

export function getWorkoutDetail(id, { force = false, fetcher = fetch } = {}) {
  if (!id || typeof id !== 'string') return Promise.reject(new FitnessApiError('Selecciona un entrenamiento válido.'));
  return cached(`workout:${id}`, async () => {
    let workout;
    if (isFitnessStaticPreview) {
      const snapshot = await getJson(detailSnapshotUrl, { fetcher });
      workout = snapshot.data?.find(item => item.id === id) ?? null;
    } else {
      const result = await getJson('/graphql', {
        fetcher,
        body: { query: WORKOUT_QUERY, operationName: 'DetalleEntrenamiento', variables: { id } },
      });
      if (result.errors?.length) throw new FitnessApiError(`GraphQL: ${result.errors[0].message}`);
      workout = result.data?.entrenamiento;
    }
    if (!workout) throw new FitnessApiError('No se encontró el entrenamiento solicitado.', 404);
    if (!Array.isArray(workout.ejercicios) || !Number.isFinite(workout.caloriasQuemadas)) {
      throw new FitnessApiError('La API GraphQL devolvió un detalle incompleto.');
    }
    return workout;
  }, force);
}
