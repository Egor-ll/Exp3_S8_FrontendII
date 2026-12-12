import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { graphql, rest } from 'msw';
import App from '../App';
import { fallbackDetails } from '../data/workouts';
import { server } from '../mocks/server';

describe('experiencia FORMA', () => {
  beforeEach(() => localStorage.clear());

  it('carga el catálogo, filtra, consulta GraphQL y completa una rutina del plan', async () => {
    render(<App />);
    expect(await screen.findByText('Cardio en intervalos')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fuerza' }));
    expect(screen.getByText('Fuerza de cuerpo completo')).toBeInTheDocument();
    expect(screen.queryByText('Cardio en intervalos')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Todos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ver detalles de Cardio en intervalos' }));
    expect(await screen.findByText('Saltos de cuerda')).toBeInTheDocument();
    expect(screen.getByText('320')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Seleccionar rutina/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar detalle' }));
    expect(screen.getByRole('button', { name: 'Listo →' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Listo →' }));
    expect(screen.getByText('Cardio en intervalos', { selector: '.plan-item-name strong' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Marcar Cardio en intervalos como listo' }));
    expect(screen.getByText('Rutina lista')).toBeInTheDocument();
    expect(screen.getByText('100%', { selector: '.progress-copy strong' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('forma-plan'))[0].completed).toBe(true);
  });

  it('usa el catálogo de respaldo e informa que el servicio REST no está disponible', async () => {
    server.use(rest.get('/api/workouts', (_request, response, context) => response(context.status(503))));
    render(<App />);
    expect(await screen.findByText(/Usando catálogo de respaldo/)).toBeInTheDocument();
    expect(screen.getByText('Movilidad esencial')).toBeInTheDocument();
  });

  it('muestra un mensaje sin resultados al buscar una rutina inexistente', async () => {
    render(<App />);
    await screen.findByText('Core y estabilidad');
    fireEvent.change(screen.getByRole('textbox', { name: 'Buscar entrenamientos' }), { target: { value: 'natación' } });
    expect(screen.getByRole('status')).toHaveTextContent('No encontramos rutinas');
  });

  it('permite abrir Mi plan como pantalla propia desde Entrenamientos e Informe', async () => {
    render(<App />);
    await screen.findByText('Cardio en intervalos');
    const planButton = screen.getByRole('button', { name: /Mi plan/ });
    fireEvent.click(planButton);
    expect(screen.getByRole('heading', { name: /Tu plan, a tu ritmo/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Informe' }));
    expect(screen.getByRole('heading', { name: 'Tu avance, en perspectiva.' })).toBeInTheDocument();
    fireEvent.click(planButton);
    expect(await screen.findByRole('heading', { name: /Tu plan, a tu ritmo/ })).toBeInTheDocument();
  });

  it('pasa las rutinas seleccionadas a Mi plan solo al pulsar Listo y permite iniciar otro plan', async () => {
    render(<App />);
    expect(await screen.findByText('Cardio en intervalos')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Seleccionar Cardio en intervalos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Seleccionar Fuerza de cuerpo completo' }));
    expect(screen.getByText('2 rutinas seleccionadas')).toBeInTheDocument();
    expect(screen.getByText('0', { selector: '.nav-count' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Listo →' }));
    expect(screen.getByText('Cardio en intervalos', { selector: '.plan-item-name strong' })).toBeInTheDocument();
    expect(screen.getByText('Fuerza de cuerpo completo', { selector: '.plan-item-name strong' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Marcar Cardio en intervalos como listo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Marcar Fuerza de cuerpo completo como listo' }));
    fireEvent.click(screen.getByRole('button', { name: /Terminar plan/ }));
    expect(screen.getByText('Plan terminado')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Entrenamientos' }));
    expect(screen.getByText('El plan de hoy ya terminó. Ve a Mi plan e inicia uno nuevo para elegir otras rutinas.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Mi plan/ }));
    fireEvent.click(screen.getByRole('button', { name: /Iniciar un nuevo plan/ }));
    expect(await screen.findByText(/Elige tu próximo/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('forma-plan'))).toEqual([]);
    expect(JSON.parse(localStorage.getItem('forma-plan-history'))[0]).toMatchObject({ status: 'terminado', plannedCount: 2, completedCount: 2 });
  });

  it('recupera datos de detalle conocidos cuando GraphQL falla', async () => {
    server.use(graphql.query('WorkoutDetails', (_request, response, context) => response(context.errors([{ message: 'Servicio GraphQL fuera de línea' }]))));
    render(<App />);
    await screen.findByText('Cardio en intervalos');
    fireEvent.click(screen.getByRole('button', { name: 'Ver detalles de Cardio en intervalos' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Servicio GraphQL fuera de línea'));
    expect(screen.getByText('320')).toBeInTheDocument();
    expect(fallbackDetails['cardio-01'].exercises).toHaveLength(3);
  });

  it('restaura el plan persistido y tolera datos locales inválidos', async () => {
    localStorage.setItem('forma-plan', JSON.stringify([{ id: 'core-01', title: 'Core y estabilidad', duration: 25, category: 'Fuerza', completed: true }]));
    const first = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Mi plan/ }));
    expect(await screen.findByText('Core y estabilidad', { selector: '.plan-item-name strong' })).toBeInTheDocument();
    first.unmount();
    localStorage.setItem('forma-plan', '{dato roto');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Mi plan/ }));
    expect(await screen.findByText('Tu plan comienza aquí.')).toBeInTheDocument();
  });
});
