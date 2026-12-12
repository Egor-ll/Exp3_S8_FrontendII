import { fireEvent, render, screen } from '@testing-library/react';
import PlanPanel from '../../components/PlanPanel';

const plan = [{ id: 'cardio-01', title: 'Cardio en intervalos', category: 'Cardio', duration: 30, completed: false }];

describe('panel de plan semanal', () => {
  it('presenta el estado vacío y progreso inicial', () => {
    render(<PlanPanel plan={[]} progress={0} onToggleComplete={jest.fn()} onRemove={jest.fn()} />);
    expect(screen.getByText('Tu plan comienza aquí.')).toBeInTheDocument();
    expect(screen.getByLabelText('Progreso del plan: 0%')).toBeInTheDocument();
  });

  it('permite completar y quitar una rutina del plan', () => {
    const onToggleComplete = jest.fn();
    const onRemove = jest.fn();
    render(<PlanPanel plan={plan} progress={0} onToggleComplete={onToggleComplete} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole('button', { name: 'Marcar Cardio en intervalos como listo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Quitar Cardio en intervalos del plan' }));
    expect(onToggleComplete).toHaveBeenCalledWith('cardio-01');
    expect(onRemove).toHaveBeenCalledWith(plan[0]);
  });

  it('habilita terminar el plan solo cuando todas las rutinas están listas', () => {
    const onFinishDay = jest.fn();
    const { rerender } = render(<PlanPanel plan={plan} progress={0} onToggleComplete={jest.fn()} onRemove={jest.fn()} canFinishDay={false} onFinishDay={onFinishDay} />);
    expect(screen.getByRole('button', { name: /Terminar plan/ })).toBeDisabled();
    rerender(<PlanPanel plan={[{ ...plan[0], completed: true }]} progress={100} onToggleComplete={jest.fn()} onRemove={jest.fn()} canFinishDay onFinishDay={onFinishDay} />);
    fireEvent.click(screen.getByRole('button', { name: /Terminar plan/ }));
    expect(onFinishDay).toHaveBeenCalledTimes(1);
  });
});
