import { WorkoutPlan, WorkoutSession } from '../types';

export const INITIAL_PLANS: WorkoutPlan[] = [
  {
    id: 'abc-hipertrofia',
    name: 'Divisão ABC — Hipertrofia',
    subtitle: 'Clássico 3 Dias na Semana',
    level: 'Intermediário',
    goal: 'Hipertrofia',
    daysPerWeek: 3,
    description:
      'Um plano equilibrado que divide os grupos musculares em 3 treinos completos, garantindo estímulo intenso e recuperação ideal entre sessões.',
    accentColor: '#FF6B00',
    days: [
      {
        id: 'abc-a',
        label: 'Treino A',
        title: 'Peito, Ombros & Tríceps',
        focusMuscles: ['Peito', 'Ombros', 'Tríceps'],
        estimatedMinutes: 50,
        exercises: [
          { exerciseId: 'supino-reto-barra', sets: 4, reps: 10, restSeconds: 90, targetWeightKg: 50 },
          { exerciseId: 'supino-inclinado-halteres', sets: 3, reps: 10, restSeconds: 90, targetWeightKg: 20 },
          { exerciseId: 'peck-deck-voador', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 40 },
          { exerciseId: 'desenvolvimento-halteres', sets: 3, reps: 10, restSeconds: 75, targetWeightKg: 14 },
          { exerciseId: 'elevacao-lateral-halteres', sets: 3, reps: 15, restSeconds: 60, targetWeightKg: 8 },
          { exerciseId: 'triceps-pulley-corda', sets: 4, reps: 12, restSeconds: 60, targetWeightKg: 25 }
        ]
      },
      {
        id: 'abc-b',
        label: 'Treino B',
        title: 'Costas, Bíceps & Abdômen',
        focusMuscles: ['Costas', 'Bíceps', 'Abdômen'],
        estimatedMinutes: 50,
        exercises: [
          { exerciseId: 'puxada-alta-frente', sets: 4, reps: 10, restSeconds: 75, targetWeightKg: 45 },
          { exerciseId: 'remada-baixa-triangulo', sets: 4, reps: 12, restSeconds: 75, targetWeightKg: 40 },
          { exerciseId: 'remada-curvada-barra', sets: 3, reps: 8, restSeconds: 90, targetWeightKg: 50 },
          { exerciseId: 'rosca-direta-barra', sets: 3, reps: 10, restSeconds: 60, targetWeightKg: 24 },
          { exerciseId: 'rosca-martelo-halteres', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 12 },
          { exerciseId: 'abdominal-polia-crunch', sets: 3, reps: 15, restSeconds: 45, targetWeightKg: 30 }
        ]
      },
      {
        id: 'abc-c',
        label: 'Treino C',
        title: 'Pernas, Glúteos & Panturrilha',
        focusMuscles: ['Pernas', 'Glúteos', 'Panturrilhas'],
        estimatedMinutes: 55,
        exercises: [
          { exerciseId: 'agachamento-livre-barra', sets: 4, reps: 10, restSeconds: 120, targetWeightKg: 60 },
          { exerciseId: 'leg-press-45', sets: 4, reps: 12, restSeconds: 90, targetWeightKg: 140 },
          { exerciseId: 'cadeira-extensora', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 50 },
          { exerciseId: 'mesa-flexora', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 35 },
          { exerciseId: 'elevacao-pelvica-barra', sets: 3, reps: 12, restSeconds: 75, targetWeightKg: 80 },
          { exerciseId: 'panturrilha-em-pe-maquina', sets: 4, reps: 15, restSeconds: 45, targetWeightKg: 60 }
        ]
      }
    ]
  },
  {
    id: 'iniciante-maquinas',
    name: 'Adaptação em Máquinas — Iniciante',
    subtitle: 'Full Body Guiado (3 Dias)',
    level: 'Iniciante',
    goal: 'Condicionamento',
    daysPerWeek: 3,
    description:
      'Ideal para quem está começando na academia! Foca em aparelhos guiados que ensinam o movimento correto com máxima segurança articular.',
    accentColor: '#FF6B00',
    days: [
      {
        id: 'ini-a',
        label: 'Full Body A',
        title: 'Corpo Inteiro — Foco Máquinas',
        focusMuscles: ['Peito', 'Costas', 'Pernas', 'Abdômen'],
        estimatedMinutes: 40,
        exercises: [
          { exerciseId: 'peck-deck-voador', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 30 },
          { exerciseId: 'puxada-alta-frente', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 35 },
          { exerciseId: 'leg-press-45', sets: 3, reps: 12, restSeconds: 75, targetWeightKg: 100 },
          { exerciseId: 'cadeira-extensora', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 35 },
          { exerciseId: 'triceps-pulley-corda', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 15 },
          { exerciseId: 'prancha-isometrica', sets: 3, reps: 35, restSeconds: 45, targetWeightKg: 0 }
        ]
      },
      {
        id: 'ini-b',
        label: 'Full Body B',
        title: 'Corpo Inteiro — Polias & Halteres',
        focusMuscles: ['Ombros', 'Costas', 'Bíceps', 'Glúteos'],
        estimatedMinutes: 40,
        exercises: [
          { exerciseId: 'supino-inclinado-halteres', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 12 },
          { exerciseId: 'remada-baixa-triangulo', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 30 },
          { exerciseId: 'mesa-flexora', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 25 },
          { exerciseId: 'cadeira-abdutora', sets: 3, reps: 15, restSeconds: 45, targetWeightKg: 40 },
          { exerciseId: 'rosca-scott-maquina', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 15 },
          { exerciseId: 'bike-ergometrica-hiit', sets: 1, reps: 15, restSeconds: 60, targetWeightKg: 0 }
        ]
      }
    ]
  },
  {
    id: 'gluteos-pernas-pro',
    name: 'Glúteos & Inferiores Focus',
    subtitle: 'Ênfase em Pernas e Glúteos (3 Dias)',
    level: 'Intermediário',
    goal: 'Definição',
    daysPerWeek: 3,
    description:
      'Programa focado em desenvolvimento de glúteos, quadríceps e posteriores, combinado com manutenção de membros superiores.',
    accentColor: '#FF6B00',
    days: [
      {
        id: 'gp-a',
        label: 'Dia 1',
        title: 'Glúteos & Posteriores',
        focusMuscles: ['Glúteos', 'Pernas'],
        estimatedMinutes: 45,
        exercises: [
          { exerciseId: 'elevacao-pelvica-barra', sets: 4, reps: 12, restSeconds: 75, targetWeightKg: 80 },
          { exerciseId: 'mesa-flexora', sets: 4, reps: 12, restSeconds: 60, targetWeightKg: 35 },
          { exerciseId: 'gluteo-coice-polia', sets: 3, reps: 15, restSeconds: 60, targetWeightKg: 15 },
          { exerciseId: 'cadeira-abdutora', sets: 4, reps: 15, restSeconds: 45, targetWeightKg: 55 }
        ]
      },
      {
        id: 'gp-b',
        label: 'Dia 2',
        title: 'Superiores & Core',
        focusMuscles: ['Costas', 'Ombros', 'Abdômen'],
        estimatedMinutes: 40,
        exercises: [
          { exerciseId: 'puxada-alta-frente', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 35 },
          { exerciseId: 'remada-baixa-triangulo', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 30 },
          { exerciseId: 'elevacao-lateral-halteres', sets: 3, reps: 15, restSeconds: 45, targetWeightKg: 6 },
          { exerciseId: 'elevacao-pernas-paralela', sets: 3, reps: 15, restSeconds: 45, targetWeightKg: 0 }
        ]
      },
      {
        id: 'gp-c',
        label: 'Dia 3',
        title: 'Quadríceps & Panturrilha',
        focusMuscles: ['Pernas', 'Panturrilhas'],
        estimatedMinutes: 45,
        exercises: [
          { exerciseId: 'agachamento-livre-barra', sets: 4, reps: 10, restSeconds: 90, targetWeightKg: 50 },
          { exerciseId: 'leg-press-45', sets: 4, reps: 12, restSeconds: 90, targetWeightKg: 130 },
          { exerciseId: 'cadeira-extensora', sets: 4, reps: 12, restSeconds: 60, targetWeightKg: 45 },
          { exerciseId: 'afundo-halteres', sets: 3, reps: 12, restSeconds: 75, targetWeightKg: 12 },
          { exerciseId: 'panturrilha-em-pe-maquina', sets: 4, reps: 15, restSeconds: 45, targetWeightKg: 50 }
        ]
      }
    ]
  }
];

// Pre-seeded realistic workout history so Progress & Muscle Recovery charts shine immediately
const daysAgo = (d: number) => {
  const date = new Date();
  date.setDate(date.getDate() - d);
  return date.toISOString();
};

export const INITIAL_SESSIONS: WorkoutSession[] = [
  {
    id: 'seed-1',
    studentId: 'student-1',
    dateISO: daysAgo(6),
    planName: 'Divisão ABC — Hipertrofia',
    dayTitle: 'Peito, Ombros & Tríceps',
    durationSeconds: 2880,
    totalVolumeKg: 4820,
    exercises: [
      {
        exerciseId: 'supino-reto-barra',
        sets: [
          { setNumber: 1, weightKg: 46, reps: 10, completed: true, estimated1RM: 61.3 },
          { setNumber: 2, weightKg: 50, reps: 10, completed: true, estimated1RM: 66.7 },
          { setNumber: 3, weightKg: 52, reps: 8, completed: true, estimated1RM: 65.9 }
        ]
      },
      {
        exerciseId: 'peck-deck-voador',
        sets: [
          { setNumber: 1, weightKg: 35, reps: 12, completed: true, estimated1RM: 49 },
          { setNumber: 2, weightKg: 40, reps: 12, completed: true, estimated1RM: 56 },
          { setNumber: 3, weightKg: 40, reps: 10, completed: true, estimated1RM: 53.3 }
        ]
      },
      {
        exerciseId: 'triceps-pulley-corda',
        sets: [
          { setNumber: 1, weightKg: 20, reps: 12, completed: true, estimated1RM: 28 },
          { setNumber: 2, weightKg: 25, reps: 12, completed: true, estimated1RM: 35 },
          { setNumber: 3, weightKg: 25, reps: 10, completed: true, estimated1RM: 33.3 }
        ]
      }
    ]
  },
  {
    id: 'seed-2',
    studentId: 'student-1',
    dateISO: daysAgo(4),
    planName: 'Divisão ABC — Hipertrofia',
    dayTitle: 'Costas, Bíceps & Abdômen',
    durationSeconds: 3120,
    totalVolumeKg: 5460,
    exercises: [
      {
        exerciseId: 'puxada-alta-frente',
        sets: [
          { setNumber: 1, weightKg: 40, reps: 12, completed: true, estimated1RM: 56 },
          { setNumber: 2, weightKg: 45, reps: 10, completed: true, estimated1RM: 60 },
          { setNumber: 3, weightKg: 45, reps: 10, completed: true, estimated1RM: 60 }
        ]
      },
      {
        exerciseId: 'remada-baixa-triangulo',
        sets: [
          { setNumber: 1, weightKg: 35, reps: 12, completed: true, estimated1RM: 49 },
          { setNumber: 2, weightKg: 40, reps: 12, completed: true, estimated1RM: 56 },
          { setNumber: 3, weightKg: 40, reps: 10, completed: true, estimated1RM: 53.3 }
        ]
      },
      {
        exerciseId: 'rosca-direta-barra',
        sets: [
          { setNumber: 1, weightKg: 22, reps: 10, completed: true, estimated1RM: 29.3 },
          { setNumber: 2, weightKg: 24, reps: 10, completed: true, estimated1RM: 32 },
          { setNumber: 3, weightKg: 24, reps: 8, completed: true, estimated1RM: 30.4 }
        ]
      }
    ]
  },
  {
    id: 'seed-3',
    studentId: 'student-2',
    dateISO: daysAgo(2),
    planName: 'Divisão ABC — Hipertrofia',
    dayTitle: 'Pernas, Glúteos & Panturrilha',
    durationSeconds: 3420,
    totalVolumeKg: 9840,
    exercises: [
      {
        exerciseId: 'agachamento-livre-barra',
        sets: [
          { setNumber: 1, weightKg: 55, reps: 10, completed: true, estimated1RM: 73.3 },
          { setNumber: 2, weightKg: 60, reps: 10, completed: true, estimated1RM: 80 },
          { setNumber: 3, weightKg: 65, reps: 8, completed: true, estimated1RM: 82.3 }
        ]
      },
      {
        exerciseId: 'leg-press-45',
        sets: [
          { setNumber: 1, weightKg: 130, reps: 12, completed: true, estimated1RM: 182 },
          { setNumber: 2, weightKg: 140, reps: 12, completed: true, estimated1RM: 196 },
          { setNumber: 3, weightKg: 150, reps: 10, completed: true, estimated1RM: 200 }
        ]
      },
      {
        exerciseId: 'elevacao-pelvica-barra',
        sets: [
          { setNumber: 1, weightKg: 70, reps: 12, completed: true, estimated1RM: 98 },
          { setNumber: 2, weightKg: 80, reps: 12, completed: true, estimated1RM: 112 },
          { setNumber: 3, weightKg: 80, reps: 10, completed: true, estimated1RM: 106.7 }
        ]
      }
    ]
  },
  {
    id: 'seed-4',
    studentId: 'student-1',
    dateISO: daysAgo(1),
    planName: 'Divisão ABC — Hipertrofia',
    dayTitle: 'Peito, Ombros & Tríceps',
    durationSeconds: 3000,
    totalVolumeKg: 5390,
    exercises: [
      {
        exerciseId: 'supino-reto-barra',
        sets: [
          { setNumber: 1, weightKg: 50, reps: 10, completed: true, estimated1RM: 66.7 },
          { setNumber: 2, weightKg: 54, reps: 10, completed: true, estimated1RM: 72 },
          { setNumber: 3, weightKg: 56, reps: 8, completed: true, estimated1RM: 70.9 }
        ]
      },
      {
        exerciseId: 'desenvolvimento-halteres',
        sets: [
          { setNumber: 1, weightKg: 14, reps: 10, completed: true, estimated1RM: 18.7 },
          { setNumber: 2, weightKg: 16, reps: 10, completed: true, estimated1RM: 21.3 },
          { setNumber: 3, weightKg: 16, reps: 8, completed: true, estimated1RM: 20.3 }
        ]
      },
      {
        exerciseId: 'triceps-pulley-corda',
        sets: [
          { setNumber: 1, weightKg: 25, reps: 12, completed: true, estimated1RM: 35 },
          { setNumber: 2, weightKg: 27.5, reps: 12, completed: true, estimated1RM: 38.5 },
          { setNumber: 3, weightKg: 27.5, reps: 10, completed: true, estimated1RM: 36.7 }
        ]
      }
    ]
  }
];
