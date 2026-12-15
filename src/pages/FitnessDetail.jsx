import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Check, CheckCircle2, Clock3, Dumbbell, Flame, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { FitnessNotice, FitnessPill } from '../components/FitnessUi.jsx';
import { useFitness } from '../context/FitnessContext.jsx';
import { getWorkoutDetail, isFitnessStaticPreview } from '../services/fitnessApi.js';
import { getCompletedCount, progressPercent } from '../utils/fitness.js';

export default function FitnessDetail() {
  const { id } = useParams();
  const { favorites, completed, sessions, toggleFavorite, toggleExercise, finishWorkout } = useFitness();
  const [workout, setWorkout] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [request, setRequest] = useState(0);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    let active = true;
    getWorkoutDetail(id, { force: request > 0 })
      .then(data => { if (active) { setWorkout(data); setError(''); setStatus('success'); } })
      .catch(failure => { if (active) { setError(failure.message); setStatus('error'); } });
    return () => { active = false; };
  }, [id, request]);
  const retry = () => { setStatus('loading'); setRequest(value => value + 1); };
  const selected = completed[id] || [];
  const count = getCompletedCount(workout?.ejercicios, selected);
  const total = workout?.ejercicios?.length || 0;
  const percent = progressPercent(count, total);
  const favorite = favorites.includes(id);
  const finished = sessions.filter(item => item.workoutId === id).length;
  const saveSession = () => {
    if (finishWorkout(id, workout.ejercicios.map(item => item.id), workout.caloriasQuemadas)) {
      setNotice('¡Sesión registrada! Tu progreso quedó guardado en este navegador.');
    }
  };

  return <div className="ft-page ft-detail page-enter">
    <Link className="ft-back" to="/fitness"><ArrowLeft size={17} /> Volver a los entrenamientos</Link>
    <FitnessNotice status={status} error={error} onRetry={retry} />
    {status === 'success' && workout && <>
      <header className="ft-detail-hero" style={{ '--ft-color': workout.color }}>
        <div><span className="ft-eyebrow">PLAN DE ENTRENAMIENTO · {workout.categoria.toUpperCase()}</span><h1>{workout.titulo}</h1><p>{workout.descripcion}</p>
          <div className="ft-detail-tags"><FitnessPill><Clock3 size={15} /> {workout.duracion} minutos</FitnessPill><FitnessPill><Dumbbell size={15} /> {workout.nivel}</FitnessPill><FitnessPill><Flame size={15} /> {workout.caloriasQuemadas} kcal estimadas</FitnessPill></div>
          <button type="button" className={`ft-save-plan ${favorite ? 'ft-is-saved' : ''}`} onClick={() => toggleFavorite(id)} aria-pressed={favorite}><Bookmark size={17} /> {favorite ? 'Quitar de mis planes' : 'Guardar en mis planes'}</button>
        </div><div className="ft-detail-art" aria-hidden="true">{workout.emoji}</div>
      </header>
      <div className="ft-detail-info"><span><ShieldCheck size={17} /> Equipo: {workout.equipamiento}</span><span><CheckCircle2 size={17} /> Sesiones registradas: {finished}</span><span><Sparkles size={17} /> {isFitnessStaticPreview ? 'Datos de demostración estáticos' : 'Detalle consultado mediante GraphQL'}</span></div>
      <section className="ft-workout-section" aria-labelledby="exercise-list-title">
        <div className="ft-section-heading"><div><span className="ft-eyebrow">TU RUTINA PASO A PASO</span><h2 id="exercise-list-title">Ejercicios del entrenamiento</h2><p>Marca cada ejercicio cuando lo completes para seguir tu progreso.</p></div><FitnessPill>{count} de {total} ejercicios</FitnessPill></div>
        <div className="ft-exercise-layout"><div className="ft-exercise-list">
          {workout.ejercicios.map((exercise, index) => {
            const done = selected.includes(exercise.id);
            return <label key={exercise.id} className={`ft-exercise ${done ? 'ft-exercise-done' : ''}`}>
              <input type="checkbox" checked={done} aria-label={`Completar ${exercise.nombre}`} onChange={() => { setNotice(''); toggleExercise(id, exercise.id); }} />
              <span className="ft-exercise-number">{done ? <Check size={17} /> : String(index + 1).padStart(2, '0')}</span>
              <span className="ft-exercise-copy"><strong>{exercise.nombre}</strong><small>{exercise.series} · {exercise.repeticiones} · descanso {exercise.descanso}</small></span>
              <span className="ft-exercise-kcal"><Flame size={14} /> {exercise.calorias} kcal</span>
            </label>;
          })}
        </div><aside className="ft-progress-panel"><span className="ft-eyebrow">TU PROGRESO</span><strong className="ft-progress-value">{percent}%</strong><div className="ft-meter" role="progressbar" aria-label="Progreso de entrenamiento" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${percent}%` }} /></div><p>{count === total ? '¡Completaste todos los ejercicios!' : `Llevas ${count} de ${total} ejercicios de esta rutina.`}</p>
          <button type="button" disabled={!total || count < total} onClick={saveSession} className="ft-finish"><CheckCircle2 size={18} /> Registrar sesión</button>
          <small>Al registrar, los ejercicios vuelven a estar disponibles para una nueva sesión. No se realizan pagos ni servicios reales.</small>
          {notice && <p className="ft-success" role="status">{notice}</p>}
          <button className="ft-refresh" type="button" onClick={retry}><RotateCcw size={15} /> Actualizar detalle GraphQL</button>
        </aside></div>
      </section>
    </>}
  </div>;
}
