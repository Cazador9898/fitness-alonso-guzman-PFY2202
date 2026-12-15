/** Funciones puras del módulo fitness, compartidas por UI y pruebas. */
export const FITNESS_CATEGORIES = ['Todos', 'Cardio', 'Fuerza', 'Movilidad', 'Bienestar', 'Funcional'];

export function filterWorkouts(items, { search = '', category = 'Todos', level = 'Todos' } = {}) {
  const text = String(search).trim().toLocaleLowerCase('es');
  return items.filter(item =>
    (category === 'Todos' || item.categoria === category) &&
    (level === 'Todos' || item.nivel === level) &&
    (!text || `${item.titulo} ${item.categoria} ${item.resumen} ${item.equipamiento}`.toLocaleLowerCase('es').includes(text))
  );
}

export function progressPercent(completed, total) {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return Math.round(Math.min(100, Math.max(0, Number(completed) || 0) / total * 100));
}

export function formatMinutes(minutes) {
  return `${Math.max(0, Number(minutes) || 0)} min`;
}

export function getCompletedCount(exercises = [], completedIds = []) {
  const selected = new Set(completedIds);
  return exercises.filter(item => selected.has(item.id)).length;
}
