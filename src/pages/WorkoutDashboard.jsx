import { useEffect, useMemo, useState } from 'react';
import { fallbackDetails, fallbackWorkouts } from '../data/workouts';
import { usePlan } from '../contexts/PlanContext';
import WorkoutCard from '../components/WorkoutCard';
import WorkoutDetail from '../components/WorkoutDetail';
import ReportPage from './ReportPage';
import PlanPage from './PlanPage';
import { fetchWorkoutDetails } from '../services/workoutDetailsService';
import { fetchWorkouts } from '../services/workoutCatalogService';
import { filterWorkouts } from '../utils/workoutUtils';

const categories = ['Todos', 'Cardio', 'Fuerza', 'Movilidad'];

export default function WorkoutDashboard() {
  const { plan, progress, history, savedPlans, todayTicket, canFinishDay, finishDay, resetPlan, addOrRemove, toggleCompletion } = usePlan();
  const [workouts, setWorkouts] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [activeView, setActiveView] = useState('entrenamientos');
  const [selectedWorkouts, setSelectedWorkouts] = useState([]);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState('');
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    let active = true;
    fetchWorkouts().then((items) => { if (active) setWorkouts(items); }).catch((error) => {
      if (active) { setLoadError(error.message); setWorkouts(fallbackWorkouts); }
    });
    return () => { active = false; };
  }, []);

  const visibleWorkouts = useMemo(() => filterWorkouts(workouts, category, search), [workouts, category, search]);

  function toggleWorkoutSelection(workout) {
    if (todayTicket || plan.some((item) => item.id === workout.id)) return;
    setSelectedWorkouts((current) => current.some((item) => item.id === workout.id)
      ? current.filter((item) => item.id !== workout.id)
      : [...current, workout]);
  }

  function confirmWorkoutSelection() {
    if (!selectedWorkouts.length || todayTicket) return;
    selectedWorkouts.forEach(addOrRemove);
    setSelectedWorkouts([]);
    setActiveView('plan');
  }

  function beginFreshPlan() {
    resetPlan();
    setSelectedWorkouts([]);
    setActiveView('entrenamientos');
  }

  async function openDetails(workout) {
    setSelectedWorkout(workout);
    setDetail(null);
    setDetailError('');
    setLoadingDetail(true);
    try { setDetail(await fetchWorkoutDetails(workout.id)); } catch (error) {
      setDetail(fallbackDetails[workout.id]);
      setDetailError(error.message);
    } finally { setLoadingDetail(false); }
  }

  return (
    <div className="app-shell">
      <header className="site-header"><a className="brand" href="#inicio" aria-label="FORMA, inicio" onClick={() => setActiveView('entrenamientos')}><span className="brand-mark">F</span>FORMA<span className="brand-dot">.</span></a><nav aria-label="Navegación principal"><button type="button" className={activeView === 'entrenamientos' ? 'nav-link active' : 'nav-link'} aria-current={activeView === 'entrenamientos' ? 'page' : undefined} onClick={() => setActiveView('entrenamientos')}>Entrenamientos</button><button type="button" className={activeView === 'plan' ? 'nav-link active' : 'nav-link'} aria-current={activeView === 'plan' ? 'page' : undefined} onClick={() => setActiveView('plan')}>Mi plan <span className="nav-count">{plan.length}</span></button><button type="button" className={activeView === 'informe' ? 'nav-link active' : 'nav-link'} aria-current={activeView === 'informe' ? 'page' : undefined} onClick={() => setActiveView('informe')}>Informe</button></nav><button type="button" className="header-cta" onClick={() => setActiveView('plan')}>Mi semana <span>↗</span></button></header>
      <main id="inicio">
        {activeView === 'informe' ? <ReportPage workouts={workouts} plan={plan} history={history} savedPlans={savedPlans} /> : activeView === 'plan' ? <PlanPage plan={plan} progress={progress} onToggleComplete={toggleCompletion} onRemove={addOrRemove} canFinishDay={canFinishDay} onFinishDay={finishDay} todayTicket={todayTicket} onResetPlan={beginFreshPlan} onBrowseWorkouts={() => setActiveView('entrenamientos')} /> : <>
        <section className="hero"><div className="hero-copy"><p className="eyebrow"><span className="live-dot" /> TU ESPACIO DE ENTRENAMIENTO</p><h1>Haz espacio<br />para <em>sentirte bien.</em></h1><p className="hero-description">Rutinas pensadas para acompañarte. Elige una, hazla tuya y celebra cada avance.</p><a className="primary-button" href="#entrenamientos">Explorar entrenamientos <span>↓</span></a><div className="hero-note"><span className="note-line" /> TU RITMO. TU PROGRESO.</div></div><div className="hero-art" aria-label="Ilustración de una persona en movimiento"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-sun"/><div className="art-person"><span className="person-head"/><span className="person-body"/><span className="person-arm arm-left"/><span className="person-arm arm-right"/><span className="person-leg leg-left"/><span className="person-leg leg-right"/></div><span className="art-tag tag-top">MOVERSE<br />ES VOLVER</span><span className="art-tag tag-bottom">A TI MISMO.</span><span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✳</span></div><div className="hero-index">01 <span>/</span> 03</div></section>
        <section className="workouts-section" id="entrenamientos" aria-labelledby="workouts-heading"><div className="section-heading"><div><p className="eyebrow">PEQUEÑOS PASOS, GRANDES CAMBIOS</p><h2 id="workouts-heading">Elige tu próximo<br className="mobile-break" /> entrenamiento<span className="heading-period">.</span></h2></div><p className="section-aside">Encuentra una rutina para<br />cómo quieres sentirte hoy.</p></div>
          <div className="filter-row"><div className="category-filters" role="group" aria-label="Filtrar por categoría">{categories.map((item) => <button key={item} className={category === item ? 'filter-button active' : 'filter-button'} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Buscar entrenamientos" placeholder="Buscar una rutina" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>⌘ K</kbd></label></div>
          {loadError && <p className="inline-notice" role="status">Usando catálogo de respaldo: {loadError}</p>}
          {todayTicket && <p className="inline-notice" role="status">El plan de hoy ya terminó. Ve a Mi plan e inicia uno nuevo para elegir otras rutinas.</p>}
          <div className="workout-grid">{visibleWorkouts.map((workout) => <WorkoutCard key={workout.id} workout={workout} inPlan={plan.some((item) => item.id === workout.id)} selected={selectedWorkouts.some((item) => item.id === workout.id)} canSelect={!todayTicket} onDetails={openDetails} onTogglePlan={toggleWorkoutSelection} />)}</div>
          {visibleWorkouts.length === 0 && <p className="empty-results" role="status">No encontramos rutinas con esos filtros.</p>}
          {selectedWorkouts.length > 0 && <div className="selection-summary"><div><strong>{selectedWorkouts.length} {selectedWorkouts.length === 1 ? 'rutina seleccionada' : 'rutinas seleccionadas'}</strong><small>Al pulsar Listo, pasarán a Mi plan.</small></div><button type="button" disabled={Boolean(todayTicket)} onClick={confirmWorkoutSelection}>Listo <span>→</span></button></div>}
        </section>
        </>}
      </main>
      <footer className="site-footer"><a className="brand footer-brand" href="#inicio"><span className="brand-mark">F</span>FORMA<span className="brand-dot">.</span></a><span>Hecho para moverte como eres.</span><a href="#inicio">Volver arriba ↑</a></footer>
      <WorkoutDetail workout={selectedWorkout} detail={detail} loading={loadingDetail} error={detailError} inPlan={plan.some((item) => item.id === selectedWorkout?.id)} selected={selectedWorkouts.some((item) => item.id === selectedWorkout?.id)} canSelect={!todayTicket} onClose={() => setSelectedWorkout(null)} onTogglePlan={toggleWorkoutSelection} />
    </div>
  );
}
