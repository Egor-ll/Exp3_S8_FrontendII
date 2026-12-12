export async function fetchWorkouts() {
  const response = await fetch(new URL('api/workouts', window.location.href));
  if (!response.ok) throw new Error('No pudimos cargar los entrenamientos. Intenta nuevamente.');
  const data = await response.json();
  return data.workouts;
}
