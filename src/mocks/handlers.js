import { graphql, rest } from 'msw';
import { fallbackDetails, fallbackWorkouts } from '../data/workouts';

// Cada handler representa el contrato de un servicio independiente del dominio.
const responderCatalogo = (_request, response, context) => response(context.json({ workouts: fallbackWorkouts }));

export const handlers = [
  rest.get('/api/workouts', responderCatalogo),
  rest.get('/Exp3_S8_FrontendII/api/workouts', responderCatalogo),
  graphql.query('WorkoutDetails', (request, response, context) => {
    const workout = fallbackDetails[request.variables.id];
    return workout ? response(context.data({ workout })) : response(context.errors([{ message: 'Entrenamiento no encontrado' }]));
  }),
];
