import { fireEvent, render, screen } from '@testing-library/react';
import WorkoutCard from '../../components/WorkoutCard';

const workout = { id: 'cardio-01', title: 'Cardio en intervalos', duration: 30, category: 'Cardio', level: 'Intermedio', accent: 'coral' };

describe('tarjeta de entrenamiento', () => {
  it('presenta los datos y comunica la solicitud de detalles', () => {
    const onDetails = jest.fn();
    render(<WorkoutCard workout={workout} inPlan={false} onDetails={onDetails} onTogglePlan={jest.fn()} />);
    expect(screen.getByText('30 min')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ver detalles de Cardio en intervalos' }));
    expect(onDetails).toHaveBeenCalledWith(workout);
  });

  it('selecciona rutinas para confirmarlas antes de pasarlas al plan', () => {
    const onTogglePlan = jest.fn();
    const { rerender } = render(<WorkoutCard workout={workout} inPlan={false} onDetails={jest.fn()} onTogglePlan={onTogglePlan} />);
    fireEvent.click(screen.getByRole('button', { name: 'Seleccionar Cardio en intervalos' }));
    expect(onTogglePlan).toHaveBeenCalledWith(workout);
    rerender(<WorkoutCard workout={workout} inPlan={false} selected onDetails={jest.fn()} onTogglePlan={onTogglePlan} />);
    expect(screen.getByRole('button', { name: 'Quitar Cardio en intervalos de la selección' })).toHaveTextContent('✓');
    rerender(<WorkoutCard workout={workout} inPlan onDetails={jest.fn()} onTogglePlan={onTogglePlan} />);
    expect(screen.getByRole('button', { name: 'Cardio en intervalos ya está en Mi plan' })).toBeDisabled();
  });
});
