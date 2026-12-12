import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fallbackDetails } from '../data/workouts';
import { getPlanProgress, toggleWorkoutInPlan } from '../utils/workoutUtils';

const PlanContext = createContext(null);

function createPlanId(date) {
  return `${date}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function PlanProvider({ children }) {
  const today = new Date().toLocaleDateString('sv-SE');
  const [activePlanId, setActivePlanId] = useState(() => localStorage.getItem('forma-active-plan-id') || createPlanId(today));
  const [plan, setPlan] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('forma-plan') || '[]').map((item) => {
        const completedOn = item.completedOn || (item.completed ? today : null);
        return { ...item, completed: completedOn === today, completedOn: completedOn === today ? today : null };
      });
    } catch {
      return [];
    }
  });
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('forma-daily-history') || '[]'); } catch { return []; }
  });
  const [savedPlans, setSavedPlans] = useState(() => {
    try { return JSON.parse(localStorage.getItem('forma-plan-history') || '[]'); } catch { return []; }
  });

  // El plan se conserva en el navegador para mantener el progreso entre visitas.
  useEffect(() => {
    localStorage.setItem('forma-plan', JSON.stringify(plan));
  }, [plan]);

  useEffect(() => {
    localStorage.setItem('forma-daily-history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('forma-plan-history', JSON.stringify(savedPlans));
  }, [savedPlans]);

  useEffect(() => {
    localStorage.setItem('forma-active-plan-id', activePlanId);
  }, [activePlanId]);

  const todayTicket = history.find((entry) => (entry.planId === activePlanId && entry.date === today) || (!entry.planId && entry.date === today)) || null;
  const canFinishDay = plan.length > 0 && plan.every((item) => item.completed) && !todayTicket;
  const finishDay = () => {
    if (!canFinishDay) return;
    const routines = plan.map(({ id, title, category, duration }) => ({ id, title, category, duration, calories: fallbackDetails[id]?.calories || 0 }));
    setHistory((current) => current.some((entry) => entry.planId === activePlanId && entry.date === today) ? current : [...current, {
      planId: activePlanId,
      date: today,
      routines,
      completedCount: routines.length,
      completedMinutes: routines.reduce((sum, routine) => sum + routine.duration, 0),
      estimatedCalories: routines.reduce((sum, routine) => sum + routine.calories, 0),
    }]);
  };
  const resetPlan = () => {
    if (!plan.length) return;
    const routines = plan.map(({ id, title, category, duration, completed }) => ({ id, title, category, duration, completed, calories: fallbackDetails[id]?.calories || 0 }));
    setSavedPlans((current) => [...current, {
      id: activePlanId,
      date: today,
      status: todayTicket ? 'terminado' : 'reiniciado',
      routines,
      completedCount: routines.filter((routine) => routine.completed).length,
      plannedCount: routines.length,
      completedMinutes: routines.filter((routine) => routine.completed).reduce((sum, routine) => sum + routine.duration, 0),
      estimatedCalories: routines.filter((routine) => routine.completed).reduce((sum, routine) => sum + routine.calories, 0),
    }]);
    setHistory((current) => current.map((entry) => entry.date === today && !entry.planId ? { ...entry, planId: activePlanId } : entry));
    setPlan([]);
    setActivePlanId(createPlanId(today));
  };
  const toggleCompletion = (id) => {
    if (todayTicket) return;
    setPlan((current) => current.map((item) => item.id === id ? { ...item, completed: !item.completed, completedOn: item.completed ? null : today } : item));
  };

  const value = useMemo(() => ({
    plan,
    history,
    savedPlans,
    todayTicket,
    canFinishDay,
    progress: getPlanProgress(plan),
    addOrRemove: (workout) => { if (!todayTicket) setPlan((current) => toggleWorkoutInPlan(current, workout)); },
    toggleCompletion,
    resetPlan,
    finishDay,
  }), [plan, history, savedPlans, today, activePlanId, todayTicket, canFinishDay, toggleCompletion, resetPlan]);

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan() {
  return useContext(PlanContext);
}
