import { fireEvent, render, screen } from '@testing-library/react';
import WorkoutDetail from '../../components/WorkoutDetail';

const workout = { id: 'cardio-01', title: 'Cardio en intervalos', duration: 30, category: 'Cardio', level: 'Intermedio' };
const detail = { exercises: [{ name: 'Saltos de cuerda', sets: 4, reps: '45 seg' }], calories: 320 };

describe('panel de detalle', () => {
  it('muestra ejercicios, calorías y permite seleccionar la rutina', () => {
    const onClose = jest.fn();
    const onTogglePlan = jest.fn();
    render(<WorkoutDetail workout={workout} detail={detail} loading={false} error="" inPlan={false} onClose={onClose} onTogglePlan={onTogglePlan} />);
    expect(screen.getByText('Saltos de cuerda')).toBeInTheDocument();
    expect(screen.getByText('320')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Seleccionar rutina/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar detalle' }));
    expect(onTogglePlan).toHaveBeenCalledWith(workout);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('muestra estados de carga y error, y avisa si la rutina ya está en el plan', () => {
    const { rerender } = render(<WorkoutDetail workout={workout} detail={null} loading error="Servicio temporalmente no disponible" inPlan onClose={jest.fn()} onTogglePlan={jest.fn()} />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando ejercicios');
    expect(screen.getByRole('alert')).toHaveTextContent('Servicio temporalmente no disponible');
    rerender(<WorkoutDetail workout={workout} detail={detail} loading={false} error="" inPlan onClose={jest.fn()} onTogglePlan={jest.fn()} />);
    expect(screen.getByRole('button', { name: /Ya está en Mi plan/ })).toBeDisabled();
  });

  it('no renderiza un panel si no existe un entrenamiento seleccionado', () => {
    const { container } = render(<WorkoutDetail workout={null} detail={null} loading={false} error="" inPlan={false} onClose={jest.fn()} onTogglePlan={jest.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});
