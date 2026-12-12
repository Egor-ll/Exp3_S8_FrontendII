import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PlanProvider, usePlan } from '../../contexts/PlanContext';
import { fallbackWorkouts } from '../../data/workouts';

function PlanHarness() {
  const { plan, history, savedPlans, canFinishDay, todayTicket, addOrRemove, toggleCompletion, resetPlan, finishDay } = usePlan();

  return (
    <div>
      <output data-testid="cantidad-plan">{plan.length}</output>
      <output data-testid="cantidad-historial">{history.length}</output>
      <output data-testid="cantidad-archivados">{savedPlans.length}</output>
      <output data-testid="ticket-guardado">{todayTicket ? 'sí' : 'no'}</output>
      <output data-testid="puede-terminar">{canFinishDay ? 'sí' : 'no'}</output>
      {plan.map((routine) => (
        <div key={routine.id}>
          <span>{routine.title}</span>
          <button type="button" onClick={() => toggleCompletion(routine.id)}>
            {routine.completed ? 'Desmarcar' : 'Marcar'} {routine.title}
          </button>
        </div>
      ))}
      <button type="button" onClick={() => addOrRemove(fallbackWorkouts[0])}>Agregar rutina</button>
      <button type="button" onClick={resetPlan}>Iniciar nuevo plan</button>
      <button type="button" disabled={!canFinishDay} onClick={finishDay}>Terminar plan</button>
      <button type="button" onClick={finishDay}>Forzar término</button>
    </div>
  );
}

describe('estado del plan', () => {
  beforeEach(() => localStorage.clear());

  it('exige confirmar el término y permite empezar otro plan después', async () => {
    render(<PlanProvider><PlanHarness /></PlanProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Agregar rutina' }));
    fireEvent.click(screen.getByRole('button', { name: 'Marcar Cardio en intervalos' }));

    expect(screen.getByTestId('cantidad-historial')).toHaveTextContent('0');
    expect(screen.getByTestId('ticket-guardado')).toHaveTextContent('no');
    expect(screen.getByRole('button', { name: 'Terminar plan' })).toBeEnabled();
    expect(JSON.parse(localStorage.getItem('forma-daily-history'))).toEqual([]);
    expect(JSON.parse(localStorage.getItem('forma-plan'))[0].completed).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Terminar plan' }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem('forma-daily-history'))).toHaveLength(1));
    expect(JSON.parse(localStorage.getItem('forma-daily-history'))[0]).toMatchObject({ completedCount: 1, completedMinutes: 30, estimatedCalories: 320 });
    expect(screen.getByTestId('cantidad-plan')).toHaveTextContent('1');
    expect(screen.getByTestId('ticket-guardado')).toHaveTextContent('sí');
    fireEvent.click(screen.getByRole('button', { name: 'Forzar término' }));
    fireEvent.click(screen.getByRole('button', { name: 'Desmarcar Cardio en intervalos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Agregar rutina' }));
    expect(screen.getByTestId('cantidad-plan')).toHaveTextContent('1');
    expect(JSON.parse(localStorage.getItem('forma-plan'))[0].completed).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar nuevo plan' }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem('forma-plan'))).toEqual([]));
    expect(screen.getByTestId('ticket-guardado')).toHaveTextContent('no');
    fireEvent.click(screen.getByRole('button', { name: 'Agregar rutina' }));
    expect(screen.getByTestId('cantidad-plan')).toHaveTextContent('1');
    expect(screen.getByTestId('cantidad-historial')).toHaveTextContent('1');
    expect(screen.getByTestId('puede-terminar')).toHaveTextContent('no');
  });

  it('guarda el plan anterior en el historial antes de iniciar uno nuevo', async () => {
    render(<PlanProvider><PlanHarness /></PlanProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Agregar rutina' }));
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar nuevo plan' }));

    await waitFor(() => expect(JSON.parse(localStorage.getItem('forma-plan-history'))).toHaveLength(1));
    expect(JSON.parse(localStorage.getItem('forma-plan-history'))[0]).toMatchObject({ plannedCount: 1, completedCount: 0, status: 'reiniciado' });
    expect(JSON.parse(localStorage.getItem('forma-plan'))).toEqual([]);
    expect(screen.getByTestId('cantidad-archivados')).toHaveTextContent('1');
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar nuevo plan' }));
    expect(screen.getByTestId('cantidad-archivados')).toHaveTextContent('1');
  });

  it('ignora el cierre sin rutinas listas y reinicia las marcas de otro día', () => {
    localStorage.setItem('forma-plan', JSON.stringify([{ ...fallbackWorkouts[0], completed: true, completedOn: '2020-01-01' }]));
    render(<PlanProvider><PlanHarness /></PlanProvider>);
    expect(screen.getByRole('button', { name: 'Marcar Cardio en intervalos' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Forzar término' }));
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar nuevo plan' }));
    expect(screen.getByTestId('cantidad-historial')).toHaveTextContent('0');
    expect(screen.getByTestId('cantidad-archivados')).toHaveTextContent('1');
  });

  it('actualiza el identificador de los comprobantes antiguos antes de comenzar otro plan', async () => {
    const date = new Date().toLocaleDateString('sv-SE');
    localStorage.setItem('forma-plan', JSON.stringify([fallbackWorkouts[0]]));
    localStorage.setItem('forma-daily-history', JSON.stringify([{ date, completedCount: 1, completedMinutes: 30, estimatedCalories: 320 }]));
    render(<PlanProvider><PlanHarness /></PlanProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar nuevo plan' }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem('forma-daily-history'))[0].planId).toBeTruthy());
    expect(screen.getByTestId('ticket-guardado')).toHaveTextContent('no');
  });
});
