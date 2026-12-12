import { graphql, rest } from 'msw';
import { fallbackDetails, fallbackWorkouts } from '../data/workouts';

// Cada handler representa el contrato de un servicio independiente del dominio.
export const handlers = [
  rest.get(/\/api\/workouts$/, (_request, response, context) => response(context.json({ workouts: fallbackWorkouts }))),
  graphql.query('WorkoutDetails', (request, response, context) => {
    const workout = fallbackDetails[request.variables.id];
    return workout ? response(context.data({ workout })) : response(context.errors([{ message: 'Entrenamiento no encontrado' }]));
  }),
];
