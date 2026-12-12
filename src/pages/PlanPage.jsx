import PlanPanel from '../components/PlanPanel';

export default function PlanPage({ plan, progress, onToggleComplete, onRemove, canFinishDay, onFinishDay, todayTicket, onResetPlan, onBrowseWorkouts }) {
  const startNewPlan = () => {
    onResetPlan();
    onBrowseWorkouts();
  };

  return (
    <section className="plan-page" aria-labelledby="plan-page-title">
      <header className="plan-page-intro">
        <p className="eyebrow"><span className="live-dot" /> ORGANIZA TU ACTIVIDAD</p>
        <h1 id="plan-page-title">Tu plan,<br /><em>a tu ritmo.</em></h1>
        <p>Marca cada rutina como lista y termina el plan solo cuando hayas completado todo.</p>
        <div className="plan-page-actions">
          <button className="reset-plan-button" type="button" disabled={!plan.length} onClick={startNewPlan}>Iniciar un nuevo plan <span>↻</span></button>
          <small>{todayTicket ? 'El plan terminado se guardará antes de iniciar otro.' : plan.length ? 'El plan anterior quedará guardado en tu informe.' : 'Agrega rutinas desde Entrenamientos para comenzar.'}</small>
        </div>
      </header>
      {plan.length === 0 && <button className="browse-workouts-button" type="button" onClick={onBrowseWorkouts}>Ir a Entrenamientos <span>→</span></button>}
      <PlanPanel plan={plan} progress={progress} onToggleComplete={onToggleComplete} onRemove={onRemove} canFinishDay={canFinishDay} onFinishDay={onFinishDay} todayTicket={todayTicket} />
    </section>
  );
}
