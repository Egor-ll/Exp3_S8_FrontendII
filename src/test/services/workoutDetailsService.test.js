import { fetchWorkoutDetails } from '../../services/workoutDetailsService';

describe('servicio GraphQL de detalles', () => {
  it('consulta ejercicios y calorías por identificador', async () => {
    const detail = await fetchWorkoutDetails('cardio-01');
    expect(detail.calories).toBe(320);
    expect(detail.exercises[0].name).toBe('Saltos de cuerda');
  });

  it('propaga los errores GraphQL para mostrar una respuesta clara', async () => {
    await expect(fetchWorkoutDetails('missing')).rejects.toThrow('Entrenamiento no encontrado');
  });

  it('informa errores de transporte del servicio GraphQL', async () => {
    const { rest } = await import('msw');
    const { server } = await import('../../mocks/server');
    server.use(rest.post('/graphql', (_request, response, context) => response(context.status(500))));
    await expect(fetchWorkoutDetails('cardio-01')).rejects.toThrow(/No pudimos cargar el detalle/);
  });
});
