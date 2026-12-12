export async function fetchWorkoutDetails(id) {
  const base = document.querySelector('meta[name="app-base"]')?.content.replace(/\/$/, '') || '';
  const response = await fetch(`${base}/graphql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'query WorkoutDetails($id: ID!) { workout(id: $id) { exercises { name sets reps } calories } }', variables: { id } }),
  });
  if (!response.ok) throw new Error('No pudimos cargar el detalle del entrenamiento.');
  const result = await response.json();
  if (result.errors?.length) throw new Error(result.errors[0].message);
  return result.data.workout;
}
