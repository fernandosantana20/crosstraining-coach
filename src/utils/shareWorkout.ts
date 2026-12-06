import { Student, WorkoutExerciseTarget } from '../types';

export interface SharedStudentPayload {
  v: 1;
  id?: string;
  username?: string;
  password?: string;
  trainerId?: string;
  gym: string;
  trainer: string;
  name: string;
  gender?: 'male' | 'female';
  goal: Student['goal'];
  level: Student['level'];
  notes: string;
  weight: number;
  title: string;
  ex: [string, number, number, number, number][];
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildStudentShareUrl(
  student: Student,
  gymName: string,
  trainerName: string
): string {
  const payload: SharedStudentPayload = {
    v: 1,
    id: student.id,
    username: student.username,
    password: student.password,
    trainerId: student.trainerId,
    gym: gymName,
    trainer: trainerName,
    name: student.name,
    gender: student.gender,
    goal: student.goal,
    level: student.level,
    notes: student.notes,
    weight: student.bodyWeightKg,
    title: student.customWorkoutTitle,
    ex: student.enabledExercises.map((e) => [
      e.exerciseId,
      e.sets,
      e.reps,
      e.restSeconds,
      e.targetWeightKg,
    ]),
  };

  const encoded = toBase64Url(JSON.stringify(payload));
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?aluno=${encoded}`;
}

export function parseSharedStudentFromUrl(): {
  gym: string;
  trainer: string;
  studentId?: string;
  studentData: Omit<Student, 'id' | 'weightHistory' | 'injuries'>;
} | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('aluno');
    if (!raw) return null;
    const parsed = JSON.parse(fromBase64Url(raw)) as SharedStudentPayload;
    if (!parsed || parsed.v !== 1 || !parsed.name) return null;

    const enabledExercises: WorkoutExerciseTarget[] = (parsed.ex || []).map(
      ([exerciseId, sets, reps, restSeconds, targetWeightKg]) => ({
        exerciseId,
        sets,
        reps,
        restSeconds,
        targetWeightKg,
      })
    );

    const fallbackUser = parsed.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 14);

    return {
      gym: parsed.gym || 'CrossTraining Academia',
      trainer: parsed.trainer || 'Treinador',
      studentId: parsed.id,
      studentData: {
        name: parsed.name,
        username: parsed.username || fallbackUser || 'aluno',
        password: parsed.password || '1234',
        trainerId: parsed.trainerId || 'trainer-1',
        gender: parsed.gender || 'male',
        goal: parsed.goal || 'Hipertrofia',
        level: parsed.level || 'Intermediário',
        notes: parsed.notes || '',
        bodyWeightKg: parsed.weight || 72,
        customWorkoutTitle: parsed.title || `Treino de ${parsed.name}`,
        enabledExercises,
      },
    };
  } catch {
    return null;
  }
}

export function buildWhatsAppShareLink(
  studentName: string,
  username: string,
  password: string,
  shareUrl: string
): string {
  const msg = `Olá ${studentName}! Seu treino personalizado no CrossTraining Coach já está liberado.\n\nAcesso direto (1 clique): ${shareUrl}\n\nSe precisar fazer login depois:\nUsuário: ${username}\nSenha: ${password}`;
  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}
