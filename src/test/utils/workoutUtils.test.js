import { fallbackWorkouts } from '../../data/workouts';
import { filterWorkouts, getPlanProgress, toggleWorkoutCompletion, toggleWorkoutInPlan } from '../../utils/workoutUtils';

describe('herramientas del plan de entrenamiento', () => {
  it('filtra por categoría, texto y texto sin coincidencias', () => {
    expect(filterWorkouts(fallbackWorkouts, 'Fuerza', '')).toHaveLength(2);
    expect(filterWorkouts(fallbackWorkouts, 'Todos', '  CARDIO ')).toHaveLength(1);
    expect(filterWorkouts(fallbackWorkouts, 'Cardio', 'movilidad')).toHaveLength(0);
  });

  it('agrega un entrenamiento una sola vez y permite quitarlo', () => {
    const added = toggleWorkoutInPlan([], fallbackWorkouts[0]);
    expect(added).toHaveLength(1);
    expect(added[0].completed).toBe(false);
    expect(toggleWorkoutInPlan(added, fallbackWorkouts[0])).toEqual([]);
  });

  it('alterna el estado completado y calcula el progreso, incluso para un plan vacío', () => {
    const plan = toggleWorkoutInPlan([], fallbackWorkouts[0]);
    expect(getPlanProgress([])).toBe(0);
    const completed = toggleWorkoutCompletion(plan, 'cardio-01');
    expect(completed[0].completed).toBe(true);
    expect(getPlanProgress(completed)).toBe(100);
    expect(toggleWorkoutCompletion(completed, 'cardio-01')[0].completed).toBe(false);
  });
});
