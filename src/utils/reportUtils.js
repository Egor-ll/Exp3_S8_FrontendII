import { fallbackDetails } from '../data/workouts';
import { getPlanProgress } from './workoutUtils';

const reportCategories = ['Cardio', 'Fuerza', 'Movilidad'];

export function buildReport(workouts, plan, history = [], savedPlans = [], referenceDate = new Date()) {
  const month = referenceDate.toLocaleDateString('sv-SE').slice(0, 7);
  const monthlyHistory = Object.values(history.filter((entry) => entry.date.startsWith(month)).reduce((days, entry) => {
    const day = days[entry.date] || { date: entry.date, plansCompleted: 0, completedCount: 0, completedMinutes: 0, estimatedCalories: 0 };
    day.plansCompleted += 1;
    day.completedCount += entry.completedCount;
    day.completedMinutes += entry.completedMinutes;
    day.estimatedCalories += entry.estimatedCalories;
    days[entry.date] = day;
    return days;
  }, {})).sort((a, b) => b.date.localeCompare(a.date));
  const monthlySavedPlans = savedPlans.filter((entry) => entry.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const completedWorkouts = plan.filter((workout) => workout.completed);
  const categories = reportCategories.map((category) => {
    const categoryPlan = plan.filter((workout) => workout.category === category);
    const completed = categoryPlan.filter((workout) => workout.completed).length;
    return {
      name: category,
      planned: categoryPlan.length,
      completed,
      progress: categoryPlan.length ? Math.round((completed / categoryPlan.length) * 100) : 0,
    };
  });

  return {
    availableWorkouts: workouts.length,
    plannedWorkouts: plan.length,
    completedCount: completedWorkouts.length,
    completedMinutes: completedWorkouts.reduce((total, workout) => total + workout.duration, 0),
    estimatedCalories: completedWorkouts.reduce((total, workout) => total + (fallbackDetails[workout.id]?.calories || 0), 0),
    completion: getPlanProgress(plan),
    categories,
    completedWorkouts,
    monthlyHistory,
    monthlySavedPlans,
    monthly: {
      completedDays: monthlyHistory.length,
      completedRoutines: monthlyHistory.reduce((sum, entry) => sum + entry.completedCount, 0),
      completedMinutes: monthlyHistory.reduce((sum, entry) => sum + entry.completedMinutes, 0),
      estimatedCalories: monthlyHistory.reduce((sum, entry) => sum + entry.estimatedCalories, 0),
    },
    monthLabel: referenceDate.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }),
  };
}
