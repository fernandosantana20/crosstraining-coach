import React, { useState } from 'react';
import {
  Building2,
  UserPlus,
  Camera,
  Trash2,
  Users,
  Award,
  Activity,
  KeyRound,
  Pencil,
} from 'lucide-react';
import { Student, TrainerAccount } from '../types';
import { ImageEditorModal } from './ImageEditorModal';
import { ResetPasswordModal } from './ResetPasswordModal';
import { EditStudentModal, EditTrainerModal } from './EditUserModal';

interface OwnerTabProps {
  ownerName: string;
  gymName: string;
  appLogoUrl?: string;
  trainers: TrainerAccount[];
  activeTrainer: TrainerAccount;
  students: Student[];
  activeStudent: Student;
  totalSessions: number;
  onUpdateOwnerName: (name: string) => void;
  onUpdateGymName: (name: string) => void;
  onUpdateLogo: (url: string | undefined) => void;
  onSelectTrainer: (id: string) => void;
  onAddTrainer: (t: Omit<TrainerAccount, 'id'>) => void;
  onUpdateTrainer: (id: string, patch: Partial<TrainerAccount>) => void;
  onDeleteTrainer: (id: string) => void;
  onSelectStudent: (id: string) => void;
  onAddStudent: (
    s: Omit<
      Student,
      'id' | 'enabledExercises' | 'customWorkoutTitle' | 'weightHistory' | 'injuries'
    >
  ) => void;
  onUpdateStudent: (studentId: string, patch: Partial<Student>) => void;
  onAssignStudentTrainer: (studentId: string, trainerId: string) => void;
  onUpdateStudentAvatar: (studentId: string, url: string | undefined) => void;
  onDeleteStudent: (id: string) => void;
  onResetStudentPassword: (studentId: string, newPass: string, forceChange: boolean) => void;
  onResetTrainerPassword: (trainerId: string, newPass: string, forceChange: boolean) => void;
}

export const OwnerTab: React.FC<OwnerTabProps> = ({
  ownerName,
  gymName,
  appLogoUrl,
  trainers,
  activeTrainer,
  students,
  activeStudent,
  totalSessions,
  onUpdateOwnerName,
  onUpdateGymName,
  onUpdateLogo,
  onSelectTrainer,
  onAddTrainer,
  onUpdateTrainer,
  onDeleteTrainer,
  onSelectStudent,
  onAddStudent,
  onUpdateStudent,
  onAssignStudentTrainer,
  onUpdateStudentAvatar,
  onDeleteStudent,
  onResetStudentPassword,
  onResetTrainerPassword,
}) => {
  const [userType, setUserType] = useState<'trainer' | 'student'>('student');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('123456');
  const [assignedTrainerId, setAssignedTrainerId] = useState(trainers[0]?.id || 'trainer-1');
  const [specialty, setSpecialty] = useState('Personal Trainer');
  const [cref, setCref] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [goal, setGoal] = useState<Student['goal']>('Hipertrofia');
  const [level, setLevel] = useState<Student['level']>('Iniciante');
  const [weight, setWeight] = useState('72');
  const [notes, setNotes] = useState('');
  const [pendingAvatar, setPendingAvatar] = useState<string | undefined>(undefined);

  const [editorConfig, setEditorConfig] = useState<{
    title: string;
    initialUrl?: string;
    shape: 'circle' | 'square';
    onDone: (dataUrl: string) => void;
  } | null>(null);

  const [resetTarget, setResetTarget] = useState<{
    kind: 'student' | 'trainer';
    id: string;
    name: string;
    username: string;
  } | null>(null);

  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editingTrainer, setEditingTrainer] = useState<TrainerAccount | null>(null);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const autoUser =
      username.trim().toLowerCase() ||
      name
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 14);
    const finalUser = autoUser || `user${Date.now().toString().slice(-4)}`;
    if (userType === 'trainer') {
      onAddTrainer({
        name: name.trim(),
        username: finalUser,
        password: password.trim() || '123456',
        specialty: specialty.trim() || 'Personal Trainer',
        cref: cref.trim() || undefined,
        avatarUrl: pendingAvatar,
      });
    } else {
      onAddStudent({
        name: name.trim(),
        username: finalUser,
        password: password.trim() || '1234',
        trainerId: assignedTrainerId || trainers[0]?.id || 'trainer-1',
        gender,
        goal,
        level,
        bodyWeightKg: Math.max(30, parseFloat(weight) || 70),
        notes: notes.trim(),
        avatarUrl: pendingAvatar,
      });
    }
    setName('');
    setUsername('');
    setPassword(userType === 'trainer' ? '123456' : '1234');
    setNotes('');
    setCref('');
    setPendingAvatar(undefined);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
          <Building2 className="w-5 h-5 text-orange-500" />
          Gestão da Academia
        </h1>
        <p className="text-xs text-neutral-400">
          Painel do Proprietário • Cadastre treinadores, alunos e gerencie sua academia
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 text-center">
          <Award className="w-4 h-4 text-orange-500 mx-auto mb-1" />
          <p className="text-base font-black text-white">{trainers.length}</p>
          <p className="text-[10px] text-neutral-400">Treinadores</p>
        </div>
        <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 text-center">
          <Users className="w-4 h-4 text-orange-500 mx-auto mb-1" />
          <p className="text-base font-black text-white">{students.length}</p>
          <p className="text-[10px] text-neutral-400">Alunos</p>
        </div>
        <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 text-center">
          <Activity className="w-4 h-4 text-orange-500 mx-auto mb-1" />
          <p className="text-base font-black text-orange-400">{totalSessions}</p>
          <p className="text-[10px] text-neutral-400">Treinos</p>
        </div>
      </div>

      {/* Gym & Owner Identity Card */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
        <span className="text-[11px] font-black uppercase tracking-wider text-neutral-400">
          Dados da Academia & Gestor
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              setEditorConfig({
                title: 'Logo da Academia',
                initialUrl: appLogoUrl,
                shape: 'square',
                onDone: (url) => {
                  onUpdateLogo(url);
                  setEditorConfig(null);
                },
              })
            }
            className="w-14 h-14 rounded-2xl bg-black border-2 border-dashed border-orange-500/60 hover:border-orange-500 flex items-center justify-center overflow-hidden shrink-0"
            title="Alterar logo da academia"
          >
            {appLogoUrl ? (
              <img src={appLogoUrl} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-5 h-5 text-orange-500" />
            )}
          </button>
          <div className="flex-1 space-y-2">
            <div>
              <label className="text-[10px] font-bold text-neutral-500">Nome do Gestor / Proprietário</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => onUpdateOwnerName(e.target.value)}
                className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-neutral-500">Nome da Academia</label>
              <input
                type="text"
                value={gymName}
                onChange={(e) => onUpdateGymName(e.target.value)}
                className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Create New User Card (Trainer or Student) */}
      <form
        onSubmit={handleCreateUser}
        className="p-4 rounded-3xl bg-neutral-950 border border-orange-500/40 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
            <UserPlus className="w-4 h-4" />
            Criar Novo Usuário
          </h2>
          <div className="inline-flex p-0.5 rounded-xl bg-black border border-neutral-800">
            <button
              type="button"
              onClick={() => setUserType('student')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black ${
                userType === 'student' ? 'bg-orange-500 text-black' : 'text-neutral-400'
              }`}
            >
              Aluno
            </button>
            <button
              type="button"
              onClick={() => setUserType('trainer')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black ${
                userType === 'trainer' ? 'bg-orange-500 text-black' : 'text-neutral-400'
              }`}
            >
              Treinador
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              setEditorConfig({
                title: `Foto do Novo ${userType === 'trainer' ? 'Treinador' : 'Aluno'}`,
                initialUrl: pendingAvatar,
                shape: 'circle',
                onDone: (url) => {
                  setPendingAvatar(url);
                  setEditorConfig(null);
                },
              })
            }
            className="w-14 h-14 rounded-full bg-black border-2 border-dashed border-orange-500/60 hover:border-orange-500 flex items-center justify-center overflow-hidden shrink-0"
          >
            {pendingAvatar ? (
              <img src={pendingAvatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-5 h-5 text-orange-500" />
            )}
          </button>
          <div className="flex-1">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                userType === 'trainer'
                  ? 'Nome do Treinador (ex: Prof. Rafael)'
                  : 'Nome do Aluno (ex: Camila Souza)'
              }
              className="w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
            />
            <p className="text-[10px] text-neutral-500 mt-1">
              Toque na câmera para ajustar a foto no Mini Editor
            </p>
          </div>
        </div>

        {/* Login Credentials for the new user */}
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="text"
            autoCapitalize="none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Usuário (login)"
            className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
          />
          <input
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha de acesso"
            className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
          />
        </div>

        {userType === 'trainer' ? (
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="Especialidade"
              className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
            />
            <input
              type="text"
              value={cref}
              onChange={(e) => setCref(e.target.value)}
              placeholder="CREF (opcional)"
              className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
            />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'male' | 'female')}
                className="px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                <option value="male">Masculino</option>
                <option value="female">Feminino</option>
              </select>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as Student['goal'])}
                className="px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                <option value="Hipertrofia">Hipertrofia</option>
                <option value="Definição">Definição</option>
                <option value="Força">Força</option>
                <option value="Emagrecimento">Emagrecimento</option>
                <option value="Condicionamento">Condicionamento</option>
              </select>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as Student['level'])}
                className="px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                <option value="Iniciante">Iniciante</option>
                <option value="Intermediário">Intermediário</option>
                <option value="Avançado">Avançado</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="Peso (kg)"
                className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              />
              <select
                value={assignedTrainerId}
                onChange={(e) => setAssignedTrainerId(e.target.value)}
                className="col-span-2 px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    Treinador: {t.name}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observações / restrições do aluno..."
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
            />
          </>
        )}

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black transition-colors"
        >
          Cadastrar {userType === 'trainer' ? 'Treinador' : 'Aluno'}
        </button>
      </form>

      {/* Trainers List */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 px-1">
          Equipe de Treinadores ({trainers.length})
        </h3>
        {trainers.map((t) => {
          const isAct = t.id === activeTrainer.id;
          return (
            <div
              key={t.id}
              className={`p-3 rounded-2xl bg-neutral-950 border flex items-center justify-between gap-2.5 ${
                isAct ? 'border-orange-500' : 'border-neutral-800'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    setEditorConfig({
                      title: `Foto — ${t.name}`,
                      initialUrl: t.avatarUrl,
                      shape: 'circle',
                      onDone: (url) => {
                        onUpdateTrainer(t.id, { avatarUrl: url });
                        setEditorConfig(null);
                      },
                    })
                  }
                  className="w-11 h-11 rounded-full bg-black border border-neutral-700 hover:border-orange-500 overflow-hidden flex items-center justify-center shrink-0"
                  title="Editar foto"
                >
                  {t.avatarUrl ? (
                    <img src={t.avatarUrl} alt={t.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-black text-orange-500">
                      {t.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-black text-white truncate">{t.name}</p>
                  <p className="text-[10px] text-neutral-400 truncate">
                    Login: <span className="font-mono text-orange-400">{t.username}</span> •{' '}
                    {t.specialty}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingTrainer(t)}
                  className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-orange-400"
                  title="Editar dados do treinador"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setResetTarget({
                      kind: 'trainer',
                      id: t.id,
                      name: t.name,
                      username: t.username,
                    })
                  }
                  className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-orange-400"
                  title="Redefinir senha do treinador"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTrainer(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                    isAct
                      ? 'bg-orange-500 text-black'
                      : 'bg-neutral-900 text-white border border-neutral-800'
                  }`}
                >
                  {isAct ? 'Ativo' : 'Usar'}
                </button>
                {trainers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteTrainer(t.id)}
                    className="p-1.5 text-neutral-500 hover:text-orange-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Students List */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 px-1">
          Alunos da Academia ({students.length})
        </h3>
        {students.map((st) => {
          const isAct = st.id === activeStudent.id;
          return (
            <div
              key={st.id}
              className={`p-3 rounded-2xl bg-neutral-950 border flex items-center justify-between gap-2.5 ${
                isAct ? 'border-orange-500' : 'border-neutral-800'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    setEditorConfig({
                      title: `Foto — ${st.name}`,
                      initialUrl: st.avatarUrl,
                      shape: 'circle',
                      onDone: (url) => {
                        onUpdateStudentAvatar(st.id, url);
                        setEditorConfig(null);
                      },
                    })
                  }
                  className="w-11 h-11 rounded-full bg-black border border-neutral-700 hover:border-orange-500 overflow-hidden flex items-center justify-center shrink-0"
                  title="Editar foto"
                >
                  {st.avatarUrl ? (
                    <img src={st.avatarUrl} alt={st.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-black text-orange-500">
                      {st.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-black text-white truncate">{st.name}</p>
                  <p className="text-[10px] text-neutral-400 truncate">
                    Login: <span className="font-mono text-orange-400">{st.username}</span> •{' '}
                    {st.goal}
                  </p>
                  <select
                    value={st.trainerId}
                    onChange={(e) => onAssignStudentTrainer(st.id, e.target.value)}
                    className="mt-1 px-2 py-0.5 rounded-lg bg-black border border-neutral-800 text-[10px] text-neutral-300"
                  >
                    {trainers.map((t) => (
                      <option key={t.id} value={t.id}>
                        Prof: {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingStudent(st)}
                  className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-orange-400"
                  title="Editar dados do aluno"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setResetTarget({
                      kind: 'student',
                      id: st.id,
                      name: st.name,
                      username: st.username,
                    })
                  }
                  className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-orange-400"
                  title="Redefinir senha do aluno"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectStudent(st.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                    isAct
                      ? 'bg-orange-500 text-black'
                      : 'bg-neutral-900 text-white border border-neutral-800'
                  }`}
                >
                  {isAct ? 'Ativo' : 'Selecionar'}
                </button>
                {students.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteStudent(st.id)}
                    className="p-1.5 text-neutral-500 hover:text-orange-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {editorConfig && (
        <ImageEditorModal
          title={editorConfig.title}
          initialImageUrl={editorConfig.initialUrl}
          shape={editorConfig.shape}
          onSave={editorConfig.onDone}
          onClose={() => setEditorConfig(null)}
        />
      )}

      {resetTarget && (
        <ResetPasswordModal
          userName={resetTarget.name}
          username={resetTarget.username}
          roleLabel={resetTarget.kind === 'trainer' ? 'Treinador' : 'Aluno'}
          onConfirm={(newPass, forceChange) => {
            if (resetTarget.kind === 'trainer') {
              onResetTrainerPassword(resetTarget.id, newPass, forceChange);
            } else {
              onResetStudentPassword(resetTarget.id, newPass, forceChange);
            }
            setResetTarget(null);
          }}
          onClose={() => setResetTarget(null)}
        />
      )}

      {editingStudent && (
        <EditStudentModal
          student={editingStudent}
          trainers={trainers}
          canReassignTrainer
          onSave={(patch) => {
            onUpdateStudent(editingStudent.id, patch);
            setEditingStudent(null);
          }}
          onClose={() => setEditingStudent(null)}
        />
      )}

      {editingTrainer && (
        <EditTrainerModal
          trainer={editingTrainer}
          onSave={(patch) => {
            onUpdateTrainer(editingTrainer.id, patch);
            setEditingTrainer(null);
          }}
          onClose={() => setEditingTrainer(null)}
        />
      )}
    </div>
  );
};
