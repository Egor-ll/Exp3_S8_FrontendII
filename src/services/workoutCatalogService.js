export async function fetchWorkouts() {
  const base = document.querySelector('meta[name="app-base"]')?.content.replace(/\/$/, '') || '';
  const response = await fetch(`${base}/api/workouts`);
  if (!response.ok) throw new Error('No pudimos cargar los entrenamientos. Intenta nuevamente.');
  const data = await response.json();
  return data.workouts;
}
