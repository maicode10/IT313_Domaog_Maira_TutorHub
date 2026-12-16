
import type { TutorSession } from '@/types/tutoring';

// Small, fixed test data. Changing it never depends on the internet.
export const dataStructures: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz, BSIT 4',
  category: 'Programming',
  description: 'Linked lists, stacks, queues, and trees.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

export const calculus: TutorSession = {
  ...dataStructures,
  id: 2,
  subject: 'Calculus 1',
  tutor: 'Miguel Santos, BSCE 3',
  category: 'Math',
  start_time: '15:30',
  end_time: '17:00',
  color: '#7C3AED',
};

export const webDev: TutorSession = {
  ...dataStructures,
  id: 3,
  subject: 'Web Development',
  tutor: 'Lea Ramos, BSIT 3',
  day: 'Tue',
  start_time: '13:00',
  end_time: '14:30',
};

export const allSessions: TutorSession[] = [
  dataStructures,
  calculus,
  webDev,
];
