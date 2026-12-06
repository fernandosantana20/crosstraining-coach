import React, { useState } from 'react';
import {
  User,
  Dumbbell,
  RotateCcw,
  Smartphone,
  CheckCircle2,
  Shield,
  Camera,
  Lock,
  Building2,
  X,
} from 'lucide-react';
import { AppRole, Student, TrainerAccount, UserProfile } from '../types';
import { ImageEditorModal } from './ImageEditorModal';

interface ProfileTabProps {
  role: AppRole;
  devPin: string;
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
  devPin,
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

  // Hidden developer PIN unlock (tap footer version 3x)
  const [tapCount, setTapCount] = useState(0);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleSecretTap = () => {
    if (role === 'developer') return;
    const next = tapCount + 1;
    if (next >= 3) {
      setTapCount(0);
      setPinInput('');
      setPinError(false);
      setShowPinModal(true);
    } else {
      setTapCount(next);
    }
  };

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === devPin) {
      setShowPinModal(false);
      setPinInput('');
      setPinError(false);
      onSetRole('developer');
    } else {
      setPinError(true);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-xl font-black text-white tracking-tight">Configurações & Perfil</h1>
        <p className="text-xs text-neutral-400">
          Fotos com Mini Editor de Imagem e seleção de perfil de acesso
        </p>
      </div>

      {/* Public 3-Role Switcher: Proprietário | Treinador | Aluno (Dev is strictly hidden!) */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-orange-500/40 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-orange-500" />
            <h2 className="text-xs font-black uppercase tracking-wider text-orange-400">
              Perfil de Acesso
            </h2>
          </div>
          {role === 'developer' && (
            <button
              type="button"
              onClick={() => onSetRole('owner')}
              className="px-2.5 py-1 rounded-lg bg-white text-black text-[10px] font-black"
            >
              Sair do Modo Dev
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onSetRole('owner')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              role === 'owner'
                ? 'bg-orange-500 text-black border-orange-400'
                : 'bg-black text-white border-neutral-800 hover:border-orange-500/50'
            }`}
          >
            <p className="text-xs font-black flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 shrink-0" /> Dono
            </p>
            <p
              className={`text-[10px] mt-0.5 leading-tight ${
                role === 'owner' ? 'text-black/75' : 'text-neutral-400'
              }`}
            >
              Criar treinadores e alunos
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSetRole('trainer')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              role === 'trainer'
                ? 'bg-orange-500 text-black border-orange-400'
                : 'bg-black text-white border-neutral-800 hover:border-orange-500/50'
            }`}
          >
            <p className="text-xs font-black">Treinador</p>
            <p
              className={`text-[10px] mt-0.5 leading-tight ${
                role === 'trainer' ? 'text-black/75' : 'text-neutral-400'
              }`}
            >
              Criar alunos e treinos
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSetRole('student')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              role === 'student'
                ? 'bg-orange-500 text-black border-orange-400'
                : 'bg-black text-white border-neutral-800 hover:border-orange-500/50'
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
        </div>
      </div>

      {/* Trainer & Student Profile Photos with Mini Image Editor */}
      <div className="grid grid-cols-2 gap-3">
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

      {/* Discreet Version Footer — Secret 3-tap unlock for Developer ONLY */}
      <button
        type="button"
        onClick={handleSecretTap}
        className="w-full text-center pt-2 flex items-center justify-center gap-1.5 text-[11px] text-neutral-600 select-none"
      >
        <Dumbbell className="w-3.5 h-3.5 text-orange-500" />
        CrossTraining Coach • v1.0
      </button>

      {/* Mini Image Editor Modal */}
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

      {/* Secret Developer PIN Unlock Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <form
            onSubmit={handleVerifyPin}
            className="w-full max-w-xs rounded-3xl bg-neutral-950 border border-orange-500/50 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-orange-500" />
                <h3 className="text-sm font-black text-white">Acesso Desenvolvedor</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPinModal(false)}
                className="p-1 rounded-full bg-neutral-900 text-neutral-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-neutral-400">
              Área exclusiva do desenvolvedor. Digite o PIN para desbloquear o Dev Studio.
            </p>
            <div>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="Digite o PIN"
                className="w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-center text-base font-mono tracking-widest text-white focus:outline-none focus:border-orange-500"
              />
              {pinError && (
                <p className="text-[11px] text-orange-400 font-bold text-center mt-1.5">
                  PIN incorreto. Tente novamente.
                </p>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black"
            >
              Desbloquear Dev Studio
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
