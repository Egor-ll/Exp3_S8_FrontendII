export default function WorkoutCard({ workout, inPlan, selected = false, canSelect = true, onDetails, onTogglePlan }) {
  const selectionLabel = inPlan
    ? `${workout.title} ya está en Mi plan`
    : selected ? `Quitar ${workout.title} de la selección` : `Seleccionar ${workout.title}`;

  return (
    <article className={`workout-card accent-${workout.accent}`}>
      <div className="card-art" aria-hidden="true"><span>{workout.category === 'Cardio' ? '↗' : workout.category === 'Fuerza' ? '✳' : '◌'}</span><i /></div>
      <div className="card-content">
        <div className="card-meta"><span>{workout.category}</span><span>{workout.duration} min</span></div>
        <h3>{workout.title}</h3>
        <p>{workout.level}</p>
        <div className="card-actions">
          <button className="text-button" onClick={() => onDetails(workout)} aria-label={`Ver detalles de ${workout.title}`}>Ver rutina <span>↗</span></button>
          <button className={inPlan || selected ? 'icon-button selected' : 'icon-button'} disabled={inPlan || !canSelect} onClick={() => onTogglePlan(workout)} aria-label={selectionLabel}>{inPlan || selected ? '✓' : '+'}</button>
        </div>
      </div>
    </article>
  );
}
