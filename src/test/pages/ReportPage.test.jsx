import { fireEvent, render, screen } from '@testing-library/react';
import { fallbackWorkouts } from '../../data/workouts';
import ReportPage from '../../pages/ReportPage';

describe('informe de actividad', () => {
  it('muestra gráficos y un mensaje inicial cuando aún no hay sesiones', () => {
    render(<ReportPage workouts={fallbackWorkouts} plan={[]} />);
    expect(screen.getByRole('heading', { name: 'Tu avance, en perspectiva.' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Progreso del plan: 0 por ciento' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Progreso del plan por categoría' })).toBeInTheDocument();
    expect(screen.getByText('Tu primera sesión empieza cuando tú quieras.')).toBeInTheDocument();
  });

  it('presenta minutos, calorías estimadas y rutinas completadas', () => {
    const plan = [{ ...fallbackWorkouts[0], completed: true }];
    render(<ReportPage workouts={fallbackWorkouts} plan={plan} />);
    expect(screen.getByRole('img', { name: 'Progreso del plan: 100 por ciento' })).toBeInTheDocument();
    expect(screen.getByText('Cardio en intervalos')).toBeInTheDocument();
    expect(screen.getByText('320 kcal')).toBeInTheDocument();
    expect(screen.getByText('30', { selector: '.report-metric strong' })).toBeInTheDocument();
  });

  it('presenta los informes diarios y los planes guardados del mes', () => {
    const date = new Date().toLocaleDateString('sv-SE');
    const previousMonth = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 12).toLocaleDateString('sv-SE').slice(0, 7);
    const history = [
      { date, planId: 'sesion-a', completedCount: 1, completedMinutes: 30, estimatedCalories: 320 },
      { date, planId: 'sesion-b', completedCount: 2, completedMinutes: 65, estimatedCalories: 470 },
    ];
    const savedPlans = [
      { id: 'archivo-a', date, plannedCount: 2, completedCount: 1, completedMinutes: 30, estimatedCalories: 320, status: 'reiniciado' },
      { id: 'archivo-b', date: `${previousMonth}-10`, plannedCount: 1, completedCount: 0, completedMinutes: 0, estimatedCalories: 0, status: 'reiniciado' },
    ];
    render(<ReportPage workouts={fallbackWorkouts} plan={[]} history={history} savedPlans={savedPlans} />);

    expect(screen.getByText('2 planes · 3 rutinas realizadas')).toBeInTheDocument();
    expect(screen.getByText('Plan reiniciado · 1 de 2 rutinas listas')).toBeInTheDocument();
    expect(screen.getByText('95', { selector: '.monthly-metrics strong' })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Mes del informe' }), { target: { value: previousMonth } });
    const previousMonthLabel = new Date(`${previousMonth}-01T12:00:00`).toLocaleDateString('es-CL', { month: 'long', year: 'numeric' });
    expect(screen.getByRole('heading', { name: `Progreso de ${previousMonthLabel}` })).toBeInTheDocument();
    expect(screen.getByText('Aún no hay planes terminados este mes. Cuando completes todas las rutinas y pulses “Terminar plan”, aparecerá aquí.')).toBeInTheDocument();
  });
});
