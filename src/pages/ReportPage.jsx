import { useState } from 'react';
import { fallbackDetails } from '../data/workouts';
import { buildReport } from '../utils/reportUtils';

export default function ReportPage({ workouts, plan, history = [], savedPlans = [] }) {
  const currentMonth = new Date().toLocaleDateString('sv-SE').slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const availableMonths = [...new Set([currentMonth, ...history.map((entry) => entry.date.slice(0, 7)), ...savedPlans.map((entry) => entry.date.slice(0, 7))])].sort().reverse();
  const report = buildReport(workouts, plan, history, savedPlans, new Date(`${selectedMonth}-01T12:00:00`));
  const circleLength = 2 * Math.PI * 48;
  const progressOffset = circleLength * (1 - report.completion / 100);

  return (
    <section className="report-page" aria-labelledby="report-title">
      <header className="report-intro">
        <p className="eyebrow"><span className="live-dot" /> TU INFORME DE ACTIVIDAD</p>
        <h1 id="report-title">Tu avance,<br /><em>en perspectiva.</em></h1>
        <p>Un resumen de tus rutinas y planes terminados. El avance se registra en el informe cuando confirmas que completaste todo el plan. Las calorías son estimaciones.</p>
      </header>

      <div className="report-metrics" aria-label="Resumen de actividad">
        <article className="report-metric"><span>RUTINAS DISPONIBLES</span><strong>{report.availableWorkouts}</strong><small>en el catálogo</small></article>
        <article className="report-metric"><span>EN MI PLAN</span><strong>{report.plannedWorkouts}</strong><small>{report.completedCount} completadas</small></article>
        <article className="report-metric"><span>MINUTOS COMPLETADOS</span><strong>{report.completedMinutes}<i> min</i></strong><small>según duración de rutina</small></article>
        <article className="report-metric"><span>ENERGÍA ESTIMADA</span><strong>{report.estimatedCalories}<i> kcal</i></strong><small>en sesiones completadas</small></article>
      </div>

      <section className="monthly-report" aria-labelledby="monthly-title">
        <div className="report-panel-heading"><div><p className="eyebrow">SEGUIMIENTO MENSUAL</p><h2 id="monthly-title">Progreso de {report.monthLabel}</h2></div><label className="month-picker">Mes del informe<select aria-label="Mes del informe" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)}>{availableMonths.map((month) => <option key={month} value={month}>{new Date(`${month}-01T12:00:00`).toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })}</option>)}</select></label></div>
        <div className="monthly-metrics"><article><strong>{report.monthly.completedDays}</strong><span>días con plan terminado</span></article><article><strong>{report.monthly.completedRoutines}</strong><span>rutinas completadas</span></article><article><strong>{report.monthly.completedMinutes}<i> min</i></strong><span>tiempo acumulado</span></article><article><strong>{report.monthly.estimatedCalories}<i> kcal</i></strong><span>energía estimada</span></article></div>
        <div className="daily-history"><h3>Actividad por día</h3>{report.monthlyHistory.length === 0 ? <p className="history-empty">Aún no hay planes terminados este mes. Cuando completes todas las rutinas y pulses “Terminar plan”, aparecerá aquí.</p> : <ul>{report.monthlyHistory.map((entry) => <li key={entry.date}><span className="history-check">✓</span><div><strong>{new Date(`${entry.date}T12:00:00`).toLocaleDateString('es-CL', { dateStyle: 'long' })}</strong><small>{entry.plansCompleted} {entry.plansCompleted === 1 ? 'plan' : 'planes'} · {entry.completedCount} rutinas realizadas</small></div><span>{entry.completedMinutes} min</span><span>{entry.estimatedCalories} kcal</span></li>)}</ul>}</div>
      </section>

      <section className="saved-plans-section" aria-labelledby="saved-plans-title">
        <div className="report-panel-heading"><div><p className="eyebrow">HISTORIAL DE PLANES</p><h2 id="saved-plans-title">Planes anteriores en {report.monthLabel}</h2></div><span className="completed-total">{report.monthlySavedPlans.length} GUARDADOS</span></div>
        {report.monthlySavedPlans.length === 0 ? <p className="history-empty">Al terminar o reiniciar un plan, la copia anterior se guardará aquí.</p> : <ul className="daily-history-list">{report.monthlySavedPlans.map((entry) => <li key={entry.id}><span className="archive-mark">↻</span><div><strong>{new Date(`${entry.date}T12:00:00`).toLocaleDateString('es-CL', { dateStyle: 'long' })}</strong><small>{entry.status === 'terminado' ? 'Plan terminado' : 'Plan reiniciado'} · {entry.completedCount} de {entry.plannedCount} rutinas listas</small></div><span>{entry.completedMinutes} min</span><span>{entry.estimatedCalories} kcal</span></li>)}</ul>}
      </section>

      <div className="report-panels">
        <section className="report-panel progress-panel" aria-labelledby="progress-chart-title">
          <div className="report-panel-heading"><div><p className="eyebrow">CONSTANCIA</p><h2 id="progress-chart-title">Progreso del plan</h2></div><span className="chart-period">ACTUAL</span></div>
          <div className="progress-chart-layout">
            <figure className="progress-donut">
              <svg viewBox="0 0 120 120" role="img" aria-label={`Progreso del plan: ${report.completion} por ciento`}>
                <circle className="donut-track" cx="60" cy="60" r="48" />
                <circle className="donut-value" cx="60" cy="60" r="48" strokeDasharray={circleLength} strokeDashoffset={progressOffset} />
              </svg>
              <figcaption><strong>{report.completion}%</strong><span>completado</span></figcaption>
            </figure>
            <div className="progress-legend"><p><span className="legend-dot done" />Completadas<strong>{report.completedCount}</strong></p><p><span className="legend-dot pending" />Pendientes<strong>{report.plannedWorkouts - report.completedCount}</strong></p><p><span className="legend-dot available" />Disponibles<strong>{report.availableWorkouts}</strong></p></div>
          </div>
        </section>

        <section className="report-panel category-panel" aria-labelledby="category-chart-title">
          <div className="report-panel-heading"><div><p className="eyebrow">DISTRIBUCIÓN</p><h2 id="category-chart-title">Por categoría</h2></div><span className="chart-period">COMPLETADAS / PLAN</span></div>
          <div className="category-chart" role="img" aria-label="Progreso del plan por categoría">
            {report.categories.map((category) => (
              <div className="category-chart-row" key={category.name}>
                <span className="category-chart-name">{category.name}</span>
                <div className="category-chart-track"><span style={{ width: `${category.progress}%` }} /></div>
                <strong>{category.completed}<small> / {category.planned}</small></strong>
              </div>
            ))}
          </div>
          <p className="chart-caption">Rutinas completadas frente a las que agregaste al plan.</p>
        </section>
      </div>

      <section className="completed-section" aria-labelledby="completed-title">
        <div className="report-panel-heading"><div><p className="eyebrow">TUS LOGROS</p><h2 id="completed-title">Actividad completada</h2></div><span className="completed-total">{report.completedCount} SESIONES</span></div>
        {report.completedWorkouts.length === 0 ? (
          <div className="report-empty"><span>✳</span><p>Tu primera sesión empieza cuando tú quieras.</p><small>Agrega una rutina a tu plan y márcala como completada para verla aquí.</small></div>
        ) : (
          <ul className="completed-list">{report.completedWorkouts.map((workout) => (
            <li key={workout.id}><span className="completed-check">✓</span><span className="completed-name"><strong>{workout.title}</strong><small>{workout.category}</small></span><span className="completed-duration">{workout.duration} min</span><span className="completed-calories">{fallbackDetails[workout.id]?.calories || 0} kcal</span></li>
          ))}</ul>
        )}
      </section>
    </section>
  );
}
