export function filterWorkouts(workouts, category, search) {
  const normalizedSearch = search.trim().toLocaleLowerCase('es');
  return workouts.filter((workout) => {
    const matchesCategory = category === 'Todos' || workout.category === category;
    const matchesSearch = workout.title.toLocaleLowerCase('es').includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });
}

export function toggleWorkoutInPlan(plan, workout) {
  return plan.some((item) => item.id === workout.id)
    ? plan.filter((item) => item.id !== workout.id)
    : [...plan, { ...workout, completed: false }];
}

export function toggleWorkoutCompletion(plan, id) {
  return plan.map((item) => item.id === id ? { ...item, completed: !item.completed } : item);
}

export function getPlanProgress(plan) {
  if (!plan.length) return 0;
  return Math.round((plan.filter((item) => item.completed).length / plan.length) * 100);
}
