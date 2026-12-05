import React, { useState } from 'react';
import { User, Dumbbell, RotateCcw, Smartphone, CheckCircle2, Shield } from 'lucide-react';
import { AppRole, UserProfile } from '../types';

interface ProfileTabProps {
  role: AppRole;
  profile: UserProfile;
  totalSessions: number;
  totalExercises: number;
  totalStudents: number;
  onSetRole: (r: AppRole) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onResetDemoData: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  role,
  profile,
  totalSessions,
  totalExercises,
  totalStudents,
  onSetRole,
  onUpdateProfile,
  onResetDemoData,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-xl font-black text-white tracking-tight">Configurações & Perfil</h1>
        <p className="text-xs text-neutral-400">Alterne entre Modo Treinador e Modo Aluno</p>
      </div>

      {/* Role Switcher Card */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-orange-500/40 space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-orange-500" />
          <h2 className="text-xs font-black uppercase tracking-wider text-orange-400">
            Modo de Uso do Aplicativo
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSetRole('trainer')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              role === 'trainer'
                ? 'bg-orange-500 text-black border-orange-400'
                : 'bg-black text-white border-neutral-800'
            }`}
          >
            <p className="text-xs font-black">Modo Treinador</p>
            <p
              className={`text-[10px] mt-0.5 ${
                role === 'trainer' ? 'text-black/75' : 'text-neutral-400'
              }`}
            >
              Escolher aluno e habilitar exercícios
            </p>
          </button>
          <button
            type="button"
            onClick={() => onSetRole('student')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              role === 'student'
                ? 'bg-orange-500 text-black border-orange-400'
                : 'bg-black text-white border-neutral-800'
            }`}
          >
            <p className="text-xs font-black">Modo Aluno</p>
            <p
              className={`text-[10px] mt-0.5 ${
                role === 'student' ? 'text-black/75' : 'text-neutral-400'
              }`}
            >
              Apenas executar o treino habilitado
            </p>
          </button>
        </div>
      </div>

      {/* Hero Summary */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-2xl bg-orange-500 flex items-center justify-center text-black shrink-0">
          <User className="w-7 h-7" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-black text-white truncate">{profile.name}</h2>
          <p className="text-xs text-orange-400 truncate font-semibold">{profile.gymName}</p>
          <div className="flex items-center gap-2.5 mt-1.5 text-[11px] text-neutral-400">
            <span>
              <strong className="text-white">{totalStudents}</strong> alunos
            </span>
            <span>•</span>
            <span>
              <strong className="text-white">{totalSessions}</strong> treinos
            </span>
            <span>•</span>
            <span>
              <strong className="text-white">{totalExercises}</strong> exerc.
            </span>
          </div>
        </div>
      </div>

      {/* Editable Form */}
      <form
        onSubmit={handleSave}
        className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3"
      >
        <div>
          <label className="text-xs font-bold text-neutral-400">Nome do Treinador / Usuário</label>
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
        CrossTraining Coach • Preto, Branco & Laranja
      </div>
    </div>
  );
};
