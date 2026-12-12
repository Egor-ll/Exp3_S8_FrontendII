import { fetchWorkouts } from '../../services/workoutCatalogService';

describe('servicio REST de catálogo', () => {
  it('obtiene la colección de entrenamientos', async () => {
    const workouts = await fetchWorkouts();
    expect(workouts).toHaveLength(4);
    expect(workouts[0]).toMatchObject({ id: 'cardio-01', category: 'Cardio' });
  });

  it('informa cuando el servicio REST responde con error', async () => {
    const { rest } = await import('msw');
    const { server } = await import('../../mocks/server');
    server.use(rest.get('/api/workouts', (_request, response, context) => response(context.status(503))));
    await expect(fetchWorkouts()).rejects.toThrow(/No pudimos cargar/);
  });
});
