import { createContext, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'getiomark_fitness_progress_v1';
const FitnessContext = createContext(null);
const initialState = { favorites: [], completed: {}, sessions: [] };

function readProgress() {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return value && Array.isArray(value.favorites) && value.completed && typeof value.completed === 'object' && Array.isArray(value.sessions)
      ? value : initialState;
  } catch { return initialState; }
}

export function FitnessProvider({ children }) {
  const [progress, setProgress] = useState(readProgress);
  const update = (producer) => setProgress(previous => {
    const next = producer(previous);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch { /* El navegador puede bloquear almacenamiento; la sesión sigue funcionando. */ }
    return next;
  });

  const toggleFavorite = id => update(previous => ({
    ...previous,
    favorites: previous.favorites.includes(id)
      ? previous.favorites.filter(item => item !== id)
      : [...previous.favorites, id],
  }));

  const toggleExercise = (workoutId, exerciseId) => update(previous => {
    const existing = previous.completed[workoutId] || [];
    return { ...previous, completed: {
      ...previous.completed,
      [workoutId]: existing.includes(exerciseId)
        ? existing.filter(item => item !== exerciseId)
        : [...existing, exerciseId],
    } };
  });

  const finishWorkout = (workoutId, exerciseIds, calories) => {
    if (!exerciseIds.length || !exerciseIds.every(id => (progress.completed[workoutId] || []).includes(id))) return false;
    update(previous => ({
      ...previous,
      sessions: [...previous.sessions, { workoutId, calories, at: new Date().toISOString() }],
      completed: { ...previous.completed, [workoutId]: [] },
    }));
    return true;
  };

  const value = useMemo(() => ({ ...progress, toggleFavorite, toggleExercise, finishWorkout }), [progress]);
  return <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>;
}

export function useFitness() {
  const context = useContext(FitnessContext);
  if (!context) throw new Error('useFitness requiere FitnessProvider.');
  return context;
}
