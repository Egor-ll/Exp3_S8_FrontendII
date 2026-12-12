export const fallbackWorkouts = [
  { id: 'cardio-01', title: 'Cardio en intervalos', duration: 30, category: 'Cardio', level: 'Intermedio', accent: 'coral' },
  { id: 'strength-01', title: 'Fuerza de cuerpo completo', duration: 45, category: 'Fuerza', level: 'Todos los niveles', accent: 'lime' },
  { id: 'mobility-01', title: 'Movilidad esencial', duration: 20, category: 'Movilidad', level: 'Inicial', accent: 'violet' },
  { id: 'core-01', title: 'Core y estabilidad', duration: 25, category: 'Fuerza', level: 'Intermedio', accent: 'blue' },
];

export const fallbackDetails = {
  'cardio-01': { exercises: [{ name: 'Saltos de cuerda', sets: 4, reps: '45 seg' }, { name: 'Rodillas al pecho', sets: 3, reps: '30 seg' }, { name: 'Burpees', sets: 3, reps: '12 reps' }], calories: 320 },
  'strength-01': { exercises: [{ name: 'Sentadilla goblet', sets: 4, reps: '10 reps' }, { name: 'Flexiones', sets: 3, reps: '12 reps' }, { name: 'Remo con mancuerna', sets: 3, reps: '10 reps' }], calories: 280 },
  'mobility-01': { exercises: [{ name: 'Gato y vaca', sets: 2, reps: '10 reps' }, { name: 'Apertura de cadera', sets: 3, reps: '30 seg' }, { name: 'Rotación torácica', sets: 2, reps: '8 reps' }], calories: 110 },
  'core-01': { exercises: [{ name: 'Plancha', sets: 3, reps: '40 seg' }, { name: 'Dead bug', sets: 3, reps: '12 reps' }, { name: 'Bird dog', sets: 3, reps: '10 reps' }], calories: 190 },
};
