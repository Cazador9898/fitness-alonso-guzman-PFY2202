import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Activity, Bookmark, CheckCircle2, Clock3, Flame, HeartPulse, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useFitness } from '../context/FitnessContext.jsx';
import { getWorkouts, isFitnessStaticPreview } from '../services/fitnessApi.js';
import { FITNESS_CATEGORIES, filterWorkouts } from '../utils/fitness.js';
import { FitnessNotice, FitnessPill } from '../components/FitnessUi.jsx';

export function WorkoutCard({ workout, isFavorite, onFavorite }) {
  return <article className="ft-card" data-testid="fitness-card">
    <div className="ft-card-art" style={{ '--ft-color': workout.color }}>
      <div className="ft-card-badge"><Clock3 size={14} /> {workout.duracion} min</div>
      <span className="ft-card-emoji" aria-hidden="true">{workout.emoji}</span>
      <span className="ft-card-level">{workout.nivel}</span>
    </div>
    <div className="ft-card-body">
      <div className="ft-card-type">{workout.categoria} <span aria-hidden="true">•</span> PLAN GUIADO</div>
      <h3>{workout.titulo}</h3>
      <p>{workout.resumen}</p>
      <div className="ft-card-actions">
        <Link className="ft-card-link" to={`/fitness/entrenamiento/${workout.id}`} aria-label={`Ver detalle de ${workout.titulo}`}>Ver entrenamiento <ArrowRight size={16} /></Link>
        <button type="button" className={`ft-favorite ${isFavorite ? 'ft-favorite-on' : ''}`} onClick={() => onFavorite(workout.id)} aria-label={`${isFavorite ? 'Quitar de' : 'Guardar en'} mis planes: ${workout.titulo}`} aria-pressed={isFavorite}><Bookmark size={18} fill={isFavorite ? 'currentColor' : 'none'} /></button>
      </div>
    </div>
  </article>;
}

export default function FitnessCatalog() {
  const { favorites, sessions, toggleFavorite } = useFitness();
  const [workouts, setWorkouts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [level, setLevel] = useState('Todos');
  const [onlySaved, setOnlySaved] = useState(false);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    let active = true;
    getWorkouts({ force: request > 0 })
      .then(items => { if (active) { setWorkouts(items); setStatus('success'); setError(''); } })
      .catch(failure => { if (active) { setError(failure.message); setStatus('error'); } });
    return () => { active = false; };
  }, [request]);

  const filtered = useMemo(() => filterWorkouts(workouts, { search, category, level })
    .filter(workout => !onlySaved || favorites.includes(workout.id)), [workouts, search, category, level, onlySaved, favorites]);
  const savedCount = favorites.length;
  const sessionCalories = sessions.reduce((sum, session) => sum + (Number(session.calories) || 0), 0);
  const retry = () => { setStatus('loading'); setRequest(value => value + 1); };

  return <div className="ft-page page-enter">
    <section className="ft-hero" aria-labelledby="fitness-title">
      <div className="ft-hero-copy">
        <span className="ft-hero-tag"><HeartPulse size={16} /> GETIOMARK FIT · SEMANA 8</span>
        <h1 id="fitness-title">Tu progreso comienza con <em>un movimiento.</em></h1>
        <p>Entrena a tu ritmo. Explora rutinas, consulta cada ejercicio y registra tu avance sin salir de la aplicación.</p>
        <a className="ft-hero-cta" href="#entrenamientos">Explorar entrenamientos <ArrowRight size={17} /></a>
      </div>
      <div className="ft-hero-art" aria-hidden="true"><div className="ft-orbit ft-orbit-one"/><div className="ft-orbit ft-orbit-two"/><div className="ft-hero-icon">💪</div><div className="ft-hero-label">MOVE <strong>BETTER.</strong></div></div>
    </section>

    <div className="ft-stat-row" aria-label="Resumen de actividad">
      <div className="ft-stat"><div className="ft-stat-icon"><Activity size={20} /></div><div><strong>{workouts.length}</strong><span>Rutinas disponibles</span></div></div>
      <div className="ft-stat"><div className="ft-stat-icon ft-stat-purple"><Bookmark size={20} /></div><div><strong>{savedCount}</strong><span>Planes guardados</span></div></div>
      <div className="ft-stat"><div className="ft-stat-icon ft-stat-orange"><CheckCircle2 size={20} /></div><div><strong>{sessions.length}</strong><span>Sesiones completadas</span></div></div>
      <div className="ft-stat"><div className="ft-stat-icon ft-stat-red"><Flame size={20} /></div><div><strong>{sessionCalories}</strong><span>kcal estimadas acumuladas</span></div></div>
    </div>

    <div className="ft-data-notice"><Sparkles size={17} /><span>{isFitnessStaticPreview ? 'GitHub Pages: catálogo REST y detalles GraphQL representados con datos JSON de demostración.' : 'Modo local: GET /api/entrenamientos (REST) y POST /graphql (GraphQL).'} Los entrenamientos y calorías son ejemplos académicos.</span></div>

    <section className="ft-catalog" id="entrenamientos" aria-labelledby="workouts-title">
      <div className="ft-section-heading"><div><span className="ft-eyebrow">ENCUENTRA TU RITMO</span><h2 id="workouts-title">Explora entrenamientos</h2><p>Filtra tu próxima rutina por objetivo, nivel o duración.</p></div><FitnessPill>{filtered.length} resultados</FitnessPill></div>
      <div className="ft-filters">
        <label className="ft-search"><Search size={19} /><span className="sr-only">Buscar entrenamiento</span><input type="search" placeholder="Buscar por nombre o equipamiento..." value={search} onChange={event => setSearch(event.target.value)} /></label>
        <label className="ft-select"><SlidersHorizontal size={17} /><span className="sr-only">Filtrar categoría</span><select aria-label="Filtrar categoría" value={category} onChange={event => setCategory(event.target.value)}>{FITNESS_CATEGORIES.map(option => <option key={option}>{option}</option>)}</select></label>
        <label className="ft-select"><span className="sr-only">Filtrar nivel</span><select aria-label="Filtrar nivel" value={level} onChange={event => setLevel(event.target.value)}>{['Todos', 'Principiante', 'Intermedio', 'Avanzado'].map(option => <option key={option}>{option}</option>)}</select></label>
        <button type="button" className={`ft-saved-button ${onlySaved ? 'ft-saved-active' : ''}`} aria-pressed={onlySaved} onClick={() => setOnlySaved(value => !value)}><Bookmark size={16} /> Mis planes</button>
      </div>
      <FitnessNotice status={status} error={error} onRetry={retry} />
      {status === 'success' && (filtered.length
        ? <div className="ft-grid">{filtered.map(workout => <WorkoutCard key={workout.id} workout={workout} isFavorite={favorites.includes(workout.id)} onFavorite={toggleFavorite} />)}</div>
        : <div className="ft-empty"><span>🔎</span><h3>No hay rutinas con esos filtros</h3><p>Prueba otra categoría o vuelve a mostrar todos los entrenamientos.</p><button type="button" onClick={() => { setSearch(''); setCategory('Todos'); setLevel('Todos'); setOnlySaved(false); }}>Limpiar filtros</button></div>)}
    </section>
  </div>;
}
