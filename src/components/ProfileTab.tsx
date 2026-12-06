import React, { useState } from 'react';
import {
  User,
  Dumbbell,
  RotateCcw,
  Smartphone,
  CheckCircle2,
  Shield,
  Camera,
  Code2,
} from 'lucide-react';
import { AppRole, Student, TrainerAccount, UserProfile } from '../types';
import { ImageEditorModal } from './ImageEditorModal';

interface ProfileTabProps {
  role: AppRole;
  profile: UserProfile;
  activeTrainer: TrainerAccount;
  activeStudent: Student;
  totalSessions: number;
  totalExercises: number;
  totalStudents: number;
  onSetRole: (r: AppRole) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onUpdateTrainerAvatar: (url: string) => void;
  onUpdateStudentAvatar: (url: string) => void;
  onResetDemoData: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  role,
  profile,
  activeTrainer,
  activeStudent,
  totalSessions,
  totalExercises,
  totalStudents,
  onSetRole,
  onUpdateProfile,
  onUpdateTrainerAvatar,
  onUpdateStudentAvatar,
  onResetDemoData,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);
  const [editingTarget, setEditingTarget] = useState<'trainer' | 'student' | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-xl font-black text-white tracking-tight">Configurações & Perfil</h1>
        <p className="text-xs text-neutral-400">
          Fotos com Mini Editor de Imagem e alternância de modos
        </p>
      </div>

      {/* 3-Mode Role Switcher Card: Treinador | Aluno | Desenvolvedor */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-orange-500/40 space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-orange-500" />
          <h2 className="text-xs font-black uppercase tracking-wider text-orange-400">
            Modo de Uso do Aplicativo
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onSetRole('trainer')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              role === 'trainer'
                ? 'bg-orange-500 text-black border-orange-400'
                : 'bg-black text-white border-neutral-800'
            }`}
          >
            <p className="text-xs font-black">Treinador</p>
            <p
              className={`text-[10px] mt-0.5 leading-tight ${
                role === 'trainer' ? 'text-black/75' : 'text-neutral-400'
              }`}
            >
              Gerir alunos e treinos
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSetRole('student')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              role === 'student'
                ? 'bg-orange-500 text-black border-orange-400'
                : 'bg-black text-white border-neutral-800'
            }`}
          >
            <p className="text-xs font-black">Aluno</p>
            <p
              className={`text-[10px] mt-0.5 leading-tight ${
                role === 'student' ? 'text-black/75' : 'text-neutral-400'
              }`}
            >
              Executar treino ativo
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSetRole('developer')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              role === 'developer'
                ? 'bg-orange-500 text-black border-orange-400'
                : 'bg-black text-white border-neutral-800 hover:border-orange-500/50'
            }`}
          >
            <p className="text-xs font-black flex items-center gap-1">
              <Code2 className="w-3.5 h-3.5" /> Dev
            </p>
            <p
              className={`text-[10px] mt-0.5 leading-tight ${
                role === 'developer' ? 'text-black/75' : 'text-neutral-400'
              }`}
            >
              Cores, fonte, logo, 3D
            </p>
          </button>
        </div>
      </div>

      {/* Trainer & Student Profile Photos with Mini Image Editor */}
      <div className="grid grid-cols-2 gap-3">
        {/* Trainer Profile Photo Card */}
        <div className="p-3.5 rounded-3xl bg-neutral-950 border border-neutral-800 flex flex-col items-center text-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-orange-400">
            Foto do Treinador
          </span>
          <button
            type="button"
            onClick={() => setEditingTarget('trainer')}
            className="w-20 h-20 rounded-full bg-black border-2 border-orange-500 overflow-hidden flex items-center justify-center relative group"
          >
            {activeTrainer.avatarUrl ? (
              <img
                src={activeTrainer.avatarUrl}
                alt={activeTrainer.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-8 h-8 text-orange-500" />
            )}
            <span className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Camera className="w-5 h-5 text-white" />
            </span>
          </button>
          <p className="text-xs font-black text-white truncate max-w-full">
            {activeTrainer.name}
          </p>
          <button
            type="button"
            onClick={() => setEditingTarget('trainer')}
            className="w-full py-1.5 rounded-xl bg-orange-500 text-black text-[11px] font-black flex items-center justify-center gap-1"
          >
            <Camera className="w-3 h-3" />
            Editar Foto
          </button>
        </div>

        {/* Active Student Profile Photo Card */}
        <div className="p-3.5 rounded-3xl bg-neutral-950 border border-neutral-800 flex flex-col items-center text-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-white">
            Foto do Aluno
          </span>
          <button
            type="button"
            onClick={() => setEditingTarget('student')}
            className="w-20 h-20 rounded-full bg-black border-2 border-white/70 overflow-hidden flex items-center justify-center relative group"
          >
            {activeStudent.avatarUrl ? (
              <img
                src={activeStudent.avatarUrl}
                alt={activeStudent.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-2xl font-black text-orange-500">
                {activeStudent.name.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Camera className="w-5 h-5 text-white" />
            </span>
          </button>
          <p className="text-xs font-black text-white truncate max-w-full">
            {activeStudent.name}
          </p>
          <button
            type="button"
            onClick={() => setEditingTarget('student')}
            className="w-full py-1.5 rounded-xl bg-white text-black text-[11px] font-black flex items-center justify-center gap-1"
          >
            <Camera className="w-3 h-3" />
            Editar Foto
          </button>
        </div>
      </div>

      {/* Stats Strip */}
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

      {/* Editable Form */}
      <form
        onSubmit={handleSave}
        className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3"
      >
        <div>
          <label className="text-xs font-bold text-neutral-400">Nome do Treinador</label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => onUpdateProfile({ name: e.target.value })}
            className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-neutral-400">Nome da Academia</label>
          <input
            type="text"
            value={profile.gymName}
            onChange={(e) => onUpdateProfile({ gymName: e.target.value })}
            className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
        >
          {savedNotice ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Alterações Salvas!
            </>
          ) : (
            'Salvar Dados'
          )}
        </button>
      </form>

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

      {/* Reset Demo */}
      <button
        type="button"
        onClick={onResetDemoData}
        className="w-full py-2.5 rounded-2xl bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Restaurar Dados de Demonstração
      </button>

      <div className="text-center pt-2 flex items-center justify-center gap-1.5 text-[11px] text-neutral-600">
        <Dumbbell className="w-3.5 h-3.5 text-orange-500" />
        CrossTraining Coach • Studio Edition
      </div>

      {/* Mini Image Editor Modal inside Profile */}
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
