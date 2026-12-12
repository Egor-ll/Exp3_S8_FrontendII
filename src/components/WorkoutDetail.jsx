export default function WorkoutDetail({ workout, detail, loading, error, inPlan, selected = false, canSelect = true, onClose, onTogglePlan }) {
  if (!workout) return null;
  return (
    <div className="overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="detail-panel" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <button className="close-button" onClick={onClose} aria-label="Cerrar detalle">×</button>
        <p className="eyebrow">TU RUTINA · {workout.category.toUpperCase()}</p>
        <h2 id="detail-title">{workout.title}</h2>
        <p className="detail-summary">{workout.duration} minutos <span>·</span> {workout.level}</p>
        {loading && <p role="status">Cargando ejercicios…</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
        {detail && <>
          <div className="calorie-stat"><strong>{detail.calories}</strong><span>kcal estimadas</span></div>
          <h3>Ejercicios <span>{detail.exercises.length} movimientos</span></h3>
          <ol className="exercise-list">{detail.exercises.map((exercise, index) => <li key={exercise.name}><span className="exercise-index">{String(index + 1).padStart(2, '0')}</span><span className="exercise-name">{exercise.name}<small>{exercise.sets} series</small></span><strong>{exercise.reps}</strong></li>)}</ol>
        </>}
        <button className="primary-button full-button" disabled={inPlan || !canSelect} onClick={() => onTogglePlan(workout)}>{inPlan ? 'Ya está en Mi plan' : selected ? 'Quitar de la selección' : 'Seleccionar rutina'} <span>↗</span></button>
      </section>
    </div>
  );
}
