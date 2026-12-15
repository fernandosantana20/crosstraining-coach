import React, { useState } from 'react';
import {
  User,
  Dumbbell,
  Smartphone,
  Camera,
  LogOut,
  ShieldCheck,
  Pencil,
  CreditCard,
  Calendar,
  QrCode,
  HeartPulse,
} from 'lucide-react';
import {
  AnamnesisRecord,
  AppRole,
  BillingCharge,
  MembershipPlan,
  OwnerAccount,
  PixConfig,
  Student,
  TrainerAccount,
  UserProfile,
} from '../types';
import { ImageEditorModal } from './ImageEditorModal';
import { EditStudentModal, EditTrainerModal } from './EditUserModal';
import { getStatusBadgeClasses, getStatusLabel } from './MembershipModal';
import { PixQrModal } from './PixQrModal';
import { AnamnesisModal } from './AnamnesisModal';
import { formatBRL, formatDateBR, getPlanById } from '../utils/billing';
import { formatCNPJ, formatPhoneBR } from '../utils/cpf';
import { AddressWithCepField } from './AddressWithCepField';

interface ProfileTabProps {
  role: AppRole;
  displayName: string;
  profile: UserProfile;
  activeTrainer: TrainerAccount;
  activeStudent: Student;
  totalSessions: number;
  totalExercises: number;
  totalStudents: number;
  membershipPlans: MembershipPlan[];
  pixConfig: PixConfig;
  onUpdateTrainerAvatar: (url: string) => void;
  onUpdateStudentAvatar: (url: string) => void;
  onUpdateTrainerInfo: (patch: Partial<TrainerAccount>) => void;
  onUpdateStudentInfo: (patch: Partial<Student>) => void;
  onSaveAnamnesis?: (record: Omit<AnamnesisRecord, 'updatedAtISO'>) => void;
  onUpdateOwnerName: (name: string) => void;
  onUpdateCompanyProfile?: (patch: Partial<UserProfile>) => void;
  currentOwner?: OwnerAccount;
  onUpdateOwnerHybrid?: (patch: {
    alsoTrainer: boolean;
    specialty?: string;
    cref?: string;
  }) => void;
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
  membershipPlans,
  pixConfig,
  onUpdateTrainerAvatar,
  onUpdateStudentAvatar,
  onUpdateTrainerInfo,
  onUpdateStudentInfo,
  onSaveAnamnesis,
  onUpdateOwnerName,
  onUpdateCompanyProfile,
  currentOwner,
  onUpdateOwnerHybrid,
  onLogout,
}) => {
  const [editingTarget, setEditingTarget] = useState<'trainer' | 'student' | null>(null);
  const [editingSelfInfo, setEditingSelfInfo] = useState(false);
  const [ownerNameInput, setOwnerNameInput] = useState(profile.name);
  const [ownerSaved, setOwnerSaved] = useState(false);
  const [hybridSpecialty, setHybridSpecialty] = useState(
    currentOwner?.specialty || 'Gestor & Personal Trainer'
  );
  const [hybridCref, setHybridCref] = useState(currentOwner?.cref || '');
  const [pixCharge, setPixCharge] = useState<BillingCharge | null>(null);
  const [showAnamnesis, setShowAnamnesis] = useState(false);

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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditingTarget('student')}
              className="px-3.5 py-2 rounded-xl bg-orange-500 text-black text-xs font-black flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" />
              Foto
            </button>
            <button
              type="button"
              onClick={() => setEditingSelfInfo(true)}
              className="px-3.5 py-2 rounded-xl bg-white text-black text-xs font-black flex items-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              Editar Dados
            </button>
          </div>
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditingTarget('trainer')}
              className="px-3.5 py-2 rounded-xl bg-orange-500 text-black text-xs font-black flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" />
              Foto
            </button>
            <button
              type="button"
              onClick={() => setEditingSelfInfo(true)}
              className="px-3.5 py-2 rounded-xl bg-white text-black text-xs font-black flex items-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              Editar Dados
            </button>
          </div>
        </div>
      ) : (
        /* Owner & Developer see stats + editable Owner Name */
        <div className="space-y-3">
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

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (ownerNameInput.trim()) {
                onUpdateOwnerName(ownerNameInput.trim());
                setOwnerSaved(true);
                setTimeout(() => setOwnerSaved(false), 1800);
              }
            }}
            className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-orange-400">
                Dados do Proprietário & Empresa
              </h3>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-orange-500 text-black text-xs font-black shrink-0"
              >
                {ownerSaved ? 'Salvo!' : 'Salvar'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-neutral-400">
                  Nome do Gestor / Proprietário
                </label>
                <input
                  type="text"
                  value={ownerNameInput}
                  onChange={(e) => setOwnerNameInput(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              {onUpdateCompanyProfile && (
                <>
                  <div>
                    <label className="text-[11px] font-bold text-neutral-400">
                      Nome da Academia (Fantasia)
                    </label>
                    <input
                      type="text"
                      value={profile.gymName || ''}
                      onChange={(e) => onUpdateCompanyProfile({ gymName: e.target.value })}
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-neutral-400">Razão Social</label>
                    <input
                      type="text"
                      value={profile.companyLegalName || ''}
                      onChange={(e) =>
                        onUpdateCompanyProfile({ companyLegalName: e.target.value })
                      }
                      placeholder="Ex: CrossTraining Santana LTDA"
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-neutral-400">CNPJ</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={profile.cnpj || ''}
                      onChange={(e) =>
                        onUpdateCompanyProfile({ cnpj: formatCNPJ(e.target.value) })
                      }
                      placeholder="00.000.000/0000-00"
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-neutral-400">
                      Inscrição Estadual / Municipal
                    </label>
                    <input
                      type="text"
                      value={profile.stateRegistration || ''}
                      onChange={(e) =>
                        onUpdateCompanyProfile({ stateRegistration: e.target.value })
                      }
                      placeholder="Opcional ou Isento"
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-neutral-400">
                      Telefone / WhatsApp Comercial
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={profile.gymPhone || ''}
                      onChange={(e) =>
                        onUpdateCompanyProfile({ gymPhone: formatPhoneBR(e.target.value) })
                      }
                      placeholder="(00) 99999-9999"
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-neutral-400">
                      E-mail Corporativo
                    </label>
                    <input
                      type="email"
                      value={profile.gymEmail || ''}
                      onChange={(e) => onUpdateCompanyProfile({ gymEmail: e.target.value })}
                      placeholder="contato@academia.com.br"
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-neutral-400">
                      Instagram / Site
                    </label>
                    <input
                      type="text"
                      value={profile.gymInstagram || ''}
                      onChange={(e) =>
                        onUpdateCompanyProfile({ gymInstagram: e.target.value })
                      }
                      placeholder="@sua_academia"
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <AddressWithCepField
                      cep={profile.gymZipCode || ''}
                      onChangeCep={(gymZipCode) => onUpdateCompanyProfile({ gymZipCode })}
                      address={profile.gymAddress || ''}
                      onChangeAddress={(gymAddress) => onUpdateCompanyProfile({ gymAddress })}
                      addressLabel="Endereço da Academia (Rua, Nº, Bairro, Cidade/UF)"
                    />
                  </div>
                </>
              )}
            </div>
          </form>

          {/* Hybrid Mode: Owner + Trainer (1 Single Login) */}
          {currentOwner && onUpdateOwnerHybrid && (
            <div className="p-4 rounded-3xl bg-neutral-950 border border-orange-500/40 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-orange-400">
                    Modo Híbrido: Gestor + Treinador
                  </h3>
                  <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                    Ative se você também dá aula / monta treinos. Seu nome passa a aparecer como professor para vincular alunos e aulas, usando o mesmo login.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(currentOwner.alsoTrainer)}
                  onChange={(e) =>
                    onUpdateOwnerHybrid({
                      alsoTrainer: e.target.checked,
                      specialty: hybridSpecialty,
                      cref: hybridCref,
                    })
                  }
                  className="mt-1 w-5 h-5 accent-orange-500 shrink-0 cursor-pointer"
                />
              </div>

              {currentOwner.alsoTrainer && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-neutral-800">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400">Especialidade</label>
                    <input
                      type="text"
                      value={hybridSpecialty}
                      onChange={(e) => setHybridSpecialty(e.target.value)}
                      onBlur={() =>
                        onUpdateOwnerHybrid({
                          alsoTrainer: true,
                          specialty: hybridSpecialty,
                          cref: hybridCref,
                        })
                      }
                      placeholder="Ex: Musculação / CrossTraining"
                      className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400">CREF (opcional)</label>
                    <input
                      type="text"
                      value={hybridCref}
                      onChange={(e) => setHybridCref(e.target.value)}
                      onBlur={() =>
                        onUpdateOwnerHybrid({
                          alsoTrainer: true,
                          specialty: hybridSpecialty,
                          cref: hybridCref,
                        })
                      }
                      placeholder="Ex: 012345-G/SP"
                      className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Student Membership & Plan Card */}
      {isStudent && activeStudent.membership && (() => {
        const m = activeStudent.membership;
        const plan = getPlanById(membershipPlans, m.planId);
        return (
          <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-orange-500 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" />
                  Minha Matrícula & Plano
                </p>
                <p className="text-base font-black text-white mt-0.5">
                  Plano {plan.name}{' '}
                  <span className="text-orange-400">• {formatBRL(m.priceBRL)}</span>
                </p>
                <p className="text-[11px] text-neutral-400">
                  {m.enrollmentCode} • {plan.recurrenceLabel} ({m.paymentMethod})
                </p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0 ${getStatusBadgeClasses(
                  m.status
                )}`}
              >
                {getStatusLabel(m.status)}
              </span>
            </div>

            <div className="p-2.5 rounded-2xl bg-black border border-neutral-900 flex items-center justify-between text-xs">
              <span className="text-neutral-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-orange-500" />
                Próxima cobrança
              </span>
              <span className="font-black text-white">
                {formatDateBR(m.nextBillingDateISO)}
              </span>
            </div>

            {m.charges.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                  Últimas Cobranças
                </p>
                {m.charges.slice(0, 3).map((ch) => (
                  <div
                    key={ch.id}
                    className="px-3 py-2 rounded-xl bg-black border border-neutral-900 flex items-center justify-between text-[11px]"
                  >
                    <div>
                      <p className="font-bold text-white">{ch.cycleLabel}</p>
                      <p className="text-[10px] text-neutral-500">
                        Venc.: {formatDateBR(ch.dueDateISO)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {ch.status !== 'pago' && ch.status !== 'cancelado' && (
                        <button
                          type="button"
                          onClick={() => setPixCharge(ch)}
                          className="px-2.5 py-1 rounded-lg bg-orange-500 text-black text-[10px] font-black flex items-center gap-1"
                        >
                          <QrCode className="w-3 h-3" />
                          Pagar PIX
                        </button>
                      )}
                      <div className="text-right">
                        <p className="font-black text-white">{formatBRL(ch.amountBRL)}</p>
                        <span
                          className={`text-[9px] font-bold ${
                            ch.status === 'pago'
                              ? 'text-orange-400'
                              : ch.status === 'atrasado'
                              ? 'text-red-400'
                              : 'text-neutral-300'
                          }`}
                        >
                          {ch.status === 'pago'
                            ? 'Pago'
                            : ch.status === 'atrasado'
                            ? 'Atrasado'
                            : 'Pendente'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* Student PAR-Q / Anamnesis Card */}
      {isStudent && onSaveAnamnesis && (
        <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-wider text-orange-500 flex items-center gap-1">
              <HeartPulse className="w-3.5 h-3.5" />
              Ficha de Saúde (PAR-Q)
            </p>
            <p className="text-xs font-bold text-white mt-0.5">
              {activeStudent.anamnesis?.acceptedTerms
                ? `Anamnese e termo aceitos (${formatDateBR(activeStudent.anamnesis.updatedAtISO)})`
                : 'Preencha sua anamnese e aceite o termo de responsabilidade'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAnamnesis(true)}
            className="px-3 py-2 rounded-xl bg-orange-500 text-black text-[11px] font-black shrink-0"
          >
            {activeStudent.anamnesis?.acceptedTerms ? 'Ver / Atualizar' : 'Preencher'}
          </button>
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

      {editingSelfInfo && isStudent && (
        <EditStudentModal
          student={activeStudent}
          onSave={(patch) => {
            onUpdateStudentInfo(patch);
            setEditingSelfInfo(false);
          }}
          onClose={() => setEditingSelfInfo(false)}
        />
      )}

      {editingSelfInfo && isTrainer && (
        <EditTrainerModal
          trainer={activeTrainer}
          onSave={(patch) => {
            onUpdateTrainerInfo(patch);
            setEditingSelfInfo(false);
          }}
          onClose={() => setEditingSelfInfo(false)}
        />
      )}
      {showAnamnesis && isStudent && onSaveAnamnesis && (
        <AnamnesisModal
          student={activeStudent}
          onSave={(rec) => {
            onSaveAnamnesis(rec);
            setShowAnamnesis(false);
          }}
          onClose={() => setShowAnamnesis(false)}
        />
      )}

      {pixCharge && activeStudent.membership && (
        <PixQrModal
          studentName={activeStudent.name}
          enrollmentCode={activeStudent.membership.enrollmentCode}
          cycleLabel={pixCharge.cycleLabel}
          amountBRL={pixCharge.amountBRL}
          dueDateISO={pixCharge.dueDateISO}
          pixConfig={pixConfig}
          onClose={() => setPixCharge(null)}
        />
      )}
    </div>
  );
};
