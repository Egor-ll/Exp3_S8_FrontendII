import { fireEvent, render, screen } from '@testing-library/react';
import PlanPage from '../../pages/PlanPage';

const routine = { id: 'cardio-01', title: 'Cardio en intervalos', category: 'Cardio', duration: 30, completed: true };

describe('página Mi plan', () => {
  it('permite ir a entrenamientos si el plan está vacío', () => {
    const onBrowseWorkouts = jest.fn();
    render(<PlanPage plan={[]} progress={0} onToggleComplete={jest.fn()} onRemove={jest.fn()} onBrowseWorkouts={onBrowseWorkouts} />);
    expect(screen.getByRole('button', { name: /Iniciar un nuevo plan/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Ir a Entrenamientos/ }));
    expect(onBrowseWorkouts).toHaveBeenCalledTimes(1);
  });

  it('reinicia y conserva el plan anterior aunque ya tenga un comprobante', () => {
    const onResetPlan = jest.fn();
    const onBrowseWorkouts = jest.fn();
    render(<PlanPage plan={[routine]} progress={100} onToggleComplete={jest.fn()} onRemove={jest.fn()} todayTicket={{ date: '2026-12-11' }} onResetPlan={onResetPlan} onBrowseWorkouts={onBrowseWorkouts} />);
    expect(screen.getByText('El plan terminado se guardará antes de iniciar otro.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Iniciar un nuevo plan/ }));
    expect(onResetPlan).toHaveBeenCalledTimes(1);
    expect(onBrowseWorkouts).toHaveBeenCalledTimes(1);
  });
});
