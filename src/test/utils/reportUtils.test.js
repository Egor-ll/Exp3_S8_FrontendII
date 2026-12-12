import { fallbackWorkouts } from '../../data/workouts';
import { buildReport } from '../../utils/reportUtils';

describe('resumen de actividad', () => {
  it('calcula el estado inicial sin rutinas en el plan', () => {
    const report = buildReport(fallbackWorkouts, []);
    expect(report).toMatchObject({ availableWorkouts: 4, plannedWorkouts: 0, completedCount: 0, completedMinutes: 0, estimatedCalories: 0, completion: 0 });
    expect(report.categories.map((category) => category.progress)).toEqual([0, 0, 0]);
  });

  it('resume sesiones completadas, minutos, calorías y avance por categoría', () => {
    const plan = [
      { ...fallbackWorkouts[0], completed: true },
      { ...fallbackWorkouts[1], completed: false },
    ];
    const report = buildReport(fallbackWorkouts, plan);
    expect(report).toMatchObject({ plannedWorkouts: 2, completedCount: 1, completedMinutes: 30, estimatedCalories: 320, completion: 50 });
    expect(report.categories.find((category) => category.name === 'Cardio')).toMatchObject({ planned: 1, completed: 1, progress: 100 });
    expect(report.completedWorkouts[0].title).toBe('Cardio en intervalos');
  });

  it('calcula actividad mensual y conserva los planes reiniciados del mes elegido', () => {
    const history = [
      { date: '2026-12-03', completedCount: 2, completedMinutes: 75, estimatedCalories: 600 },
      { date: '2026-12-03', completedCount: 1, completedMinutes: 20, estimatedCalories: 190 },
      { date: '2026-11-30', completedCount: 1, completedMinutes: 20, estimatedCalories: 110 },
    ];
    const savedPlans = [{ id: '2026-12-05-1', date: '2026-12-05', plannedCount: 3, completedCount: 1, completedMinutes: 30, estimatedCalories: 320 }];
    const report = buildReport(fallbackWorkouts, [], history, savedPlans, new Date(2026, 11, 10));

    expect(report.monthly).toEqual({ completedDays: 1, completedRoutines: 3, completedMinutes: 95, estimatedCalories: 790 });
    expect(report.monthlyHistory.map((entry) => entry.date)).toEqual(['2026-12-03']);
    expect(report.monthlyHistory[0].plansCompleted).toBe(2);
    expect(report.monthlySavedPlans.map((entry) => entry.id)).toEqual(['2026-12-05-1']);
  });

});
