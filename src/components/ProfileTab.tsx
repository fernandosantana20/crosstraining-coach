import React, { useState } from 'react';
import {
  User,
  Dumbbell,
  Smartphone,
  Camera,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { AppRole, Student, TrainerAccount, UserProfile } from '../types';
import { ImageEditorModal } from './ImageEditorModal';

interface ProfileTabProps {
  role: AppRole;
  displayName: string;
  profile: UserProfile;
  activeTrainer: TrainerAccount;
  activeStudent: Student;
  totalSessions: number;
  totalExercises: number;
  totalStudents: number;
  onUpdateTrainerAvatar: (url: string) => void;
  onUpdateStudentAvatar: (url: string) => void;
  onLogout: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  role,
  displayName,
  profile,
  activeTrainer,
  activeStudent,
  totalSessions,
  totalExercises,
  totalStudents,
  onUpdateTrainerAvatar,
  onUpdateStudentAvatar,
  onLogout,
}) => {
  const [editingTarget, setEditingTarget] = useState<'trainer' | 'student' | null>(null);

  const isStudent = role === 'student';
  const isTrainer = role === 'trainer';

  const roleBadge =
    role === 'developer'
      ? 'Desenvolvedor'
      : role === 'owner'
      ? 'Proprietário / Gestor'
      : role === 'trainer'
      ? 'Treinador'
      : 'Aluno';

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-xl font-black text-white tracking-tight">Meu Perfil</h1>
        <p className="text-xs text-neutral-400">
          {isStudent
            ? 'Sua foto, dados de acesso e aplicativo no celular'
            : 'Dados da conta autenticada e Mini Editor de foto'}
        </p>
      </div>

      {/* Authenticated Account Banner */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-orange-500/40 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-orange-500 text-black">
            <ShieldCheck className="w-3 h-3" />
            {roleBadge}
          </span>
          <h2 className="text-base font-black text-white truncate mt-1.5">{displayName}</h2>
          <p className="text-xs text-neutral-400 truncate">{profile.gymName}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="shrink-0 px-3 py-2 rounded-xl bg-black hover:bg-neutral-900 border border-neutral-800 hover:border-orange-500 text-xs font-black text-white flex items-center gap-1.5 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5 text-orange-500" />
          Sair
        </button>
      </div>

      {/* Profile Photo Card(s) — Strictly Scoped by Role! */}
      {isStudent ? (
        <div className="p-5 rounded-3xl bg-neutral-950 border border-neutral-800 flex flex-col items-center text-center gap-3">
          <button
            type="button"
            onClick={() => setEditingTarget('student')}
            className="w-24 h-24 rounded-full bg-black border-2 border-orange-500 overflow-hidden flex items-center justify-center relative group"
          >
            {activeStudent.avatarUrl ? (
              <img
                src={activeStudent.avatarUrl}
                alt={activeStudent.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl font-black text-orange-500">
                {activeStudent.name.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Camera className="w-6 h-6 text-white" />
            </span>
          </button>
          <div>
            <p className="text-sm font-black text-white">{activeStudent.name}</p>
            <p className="text-xs text-neutral-400">
              Objetivo: {activeStudent.goal} • {activeStudent.level} • {activeStudent.bodyWeightKg} kg
            </p>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Usuário: <span className="font-mono text-white">{activeStudent.username}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingTarget('student')}
            className="px-4 py-2 rounded-xl bg-orange-500 text-black text-xs font-black flex items-center gap-1.5"
          >
            <Camera className="w-3.5 h-3.5" />
            Alterar Minha Foto (Mini Editor)
          </button>
        </div>
      ) : isTrainer ? (
        <div className="p-5 rounded-3xl bg-neutral-950 border border-neutral-800 flex flex-col items-center text-center gap-3">
          <button
            type="button"
            onClick={() => setEditingTarget('trainer')}
            className="w-24 h-24 rounded-full bg-black border-2 border-orange-500 overflow-hidden flex items-center justify-center relative group"
          >
            {activeTrainer.avatarUrl ? (
              <img
                src={activeTrainer.avatarUrl}
                alt={activeTrainer.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-9 h-9 text-orange-500" />
            )}
            <span className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Camera className="w-6 h-6 text-white" />
            </span>
          </button>
          <div>
            <p className="text-sm font-black text-white">{activeTrainer.name}</p>
            <p className="text-xs text-neutral-400">
              {activeTrainer.specialty} {activeTrainer.cref ? `• ${activeTrainer.cref}` : ''}
            </p>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Usuário: <span className="font-mono text-white">{activeTrainer.username}</span> •{' '}
              {totalStudents} aluno(s) vinculados
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditingTarget('trainer')}
            className="px-4 py-2 rounded-xl bg-orange-500 text-black text-xs font-black flex items-center gap-1.5"
          >
            <Camera className="w-3.5 h-3.5" />
            Alterar Minha Foto (Mini Editor)
          </button>
        </div>
      ) : (
        /* Owner & Developer see stats + quick photo editors */
        <div className="grid grid-cols-3 gap-2">
          <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 text-center">
            <p className="text-base font-black text-white">{totalStudents}</p>
            <p className="text-[10px] text-neutral-400">Alunos</p>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 text-center">
            <p className="text-base font-black text-orange-400">{totalSessions}</p>
            <p className="text-[10px] text-neutral-400">Treinos</p>
          </div>
          <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 text-center">
            <p className="text-base font-black text-white">{totalExercises}</p>
            <p className="text-[10px] text-neutral-400">Exercícios</p>
          </div>
        </div>
      )}

      {/* Install PWA Tip */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 flex items-start gap-3">
        <div className="p-2 rounded-xl bg-orange-500/15 text-orange-500 shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-xs font-bold text-white">Instale na Tela Inicial do Celular</h3>
          <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
            No Safari (iPhone) toque em <strong>Compartilhar → Adicionar à Tela de Início</strong>. No Chrome (Android) toque em <strong>⋮ → Instalar aplicativo</strong>.
          </p>
        </div>
      </div>

      {/* Full-width Logout Button */}
      <button
        type="button"
        onClick={onLogout}
        className="w-full py-3 rounded-2xl bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors"
      >
        <LogOut className="w-4 h-4 text-orange-500" />
        Sair / Trocar de Conta
      </button>

      <div className="text-center pt-2 flex items-center justify-center gap-1.5 text-[11px] text-neutral-600">
        <Dumbbell className="w-3.5 h-3.5 text-orange-500" />
        CrossTraining Coach
      </div>

      {editingTarget && (
        <ImageEditorModal
          title={
            editingTarget === 'trainer'
              ? `Mini Editor — Foto de ${activeTrainer.name}`
              : `Mini Editor — Foto de ${activeStudent.name}`
          }
          initialImageUrl={
            editingTarget === 'trainer' ? activeTrainer.avatarUrl : activeStudent.avatarUrl
          }
          shape="circle"
          onSave={(url) => {
            if (editingTarget === 'trainer') onUpdateTrainerAvatar(url);
            else onUpdateStudentAvatar(url);
            setEditingTarget(null);
          }}
          onClose={() => setEditingTarget(null)}
        />
      )}
    </div>
  );
};
