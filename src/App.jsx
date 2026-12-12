import { PlanProvider } from './contexts/PlanContext';
import WorkoutDashboard from './pages/WorkoutDashboard';

export default function App() {
  return (
    <PlanProvider>
      <WorkoutDashboard />
    </PlanProvider>
  );
}
