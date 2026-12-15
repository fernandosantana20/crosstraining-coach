import React, { useEffect, useMemo, useState } from 'react';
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
  CreditCard,
  Check,
  Calendar,
  Wallet,
  Eye,
  X,
  HeartPulse,
  Flame,
  Download,
  Printer,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import {
  AnamnesisRecord,
  AuditLogEntry,
  BillingCycle,
  ClassModality,
  DocumentTemplatesConfig,
  GymClassSession,
  GymQuotaInfo,
  MembershipPlan,
  MembershipStatus,
  PaymentMethod,
  PixConfig,
  Student,
  TrainerAccount,
  UserProfile,
} from '../types';
import { ImageEditorModal } from './ImageEditorModal';
import { ResetPasswordModal } from './ResetPasswordModal';
import { EditStudentModal, EditTrainerModal } from './EditUserModal';
import { AnamnesisModal } from './AnamnesisModal';
import { AuditLogPanel } from './AuditLogPanel';
import { AddressWithCepField } from './AddressWithCepField';
import { generatePixPayload } from '../utils/pix';
import {
  MembershipModal,
  getStatusBadgeClasses,
  getStatusLabel,
} from './MembershipModal';
import {
  formatBRL,
  formatDateBR,
  getMonthlyEquivalentBRL,
  getPlanById,
} from '../utils/billing';
import { formatCPF, isCompleteCPF, findBySameCPF, formatCNPJ, formatPhoneBR } from '../utils/cpf';

interface OwnerTabProps {
  ownerName: string;
  gymName: string;
  appLogoUrl?: string;
  trainers: TrainerAccount[];
  activeTrainer: TrainerAccount;
  students: Student[];
  activeStudent: Student;
  totalSessions: number;
  membershipPlans: MembershipPlan[];
  pixConfig: PixConfig;
  gymClasses: GymClassSession[];
  onAddGymClass: (cls: Omit<GymClassSession, 'id' | 'enrolledStudentIds'>) => void;
  onDeleteGymClass: (classId: string) => void;
  onSaveAnamnesis: (studentId: string, record: Omit<AnamnesisRecord, 'updatedAtISO'>) => void;
  onUpdatePixConfig: (patch: Partial<PixConfig>) => void;
  onUpdateOwnerName: (name: string) => void;
  onUpdateGymName: (name: string) => void;
  companyProfile?: UserProfile;
  onUpdateCompanyProfile?: (patch: Partial<UserProfile>) => void;
  onUpdateLogo: (url: string | undefined) => void;
  onSelectTrainer: (id: string) => void;
  onAddTrainer: (t: Omit<TrainerAccount, 'id'>) => void;
  onUpdateTrainer: (id: string, patch: Partial<TrainerAccount>) => void;
  onDeleteTrainer: (id: string) => void;
  onSelectStudent: (id: string) => void;
  onAddStudent: (
    s: Omit<
      Student,
      'id' | 'enabledExercises' | 'customWorkoutTitle' | 'weightHistory' | 'injuries' | 'membership'
    > & {
      planId?: BillingCycle;
      paymentMethod?: PaymentMethod;
      paidImmediately?: boolean;
    }
  ) => void;
  onUpdateStudent: (studentId: string, patch: Partial<Student>) => void;
  onAssignStudentTrainer: (studentId: string, trainerId: string) => void;
  onUpdateStudentAvatar: (studentId: string, url: string | undefined) => void;
  onDeleteStudent: (id: string) => void;
  auditLogs?: AuditLogEntry[];
  onResetStudentPassword: (studentId: string, newPass: string, forceChange: boolean) => void;
  onResetTrainerPassword: (trainerId: string, newPass: string, forceChange: boolean) => void;
  onUpdateMembershipPlan: (
    planId: BillingCycle,
    patch: Partial<Pick<MembershipPlan, 'priceBRL' | 'description' | 'active'>>
  ) => void;
  onEnrollOrChangeStudentPlan: (
    studentId: string,
    params: {
      planId: BillingCycle;
      customPriceBRL?: number;
      paymentMethod?: PaymentMethod;
      autoRenew?: boolean;
      paidImmediately?: boolean;
      startDateISO?: string;
    }
  ) => void;
  onMarkChargePaid: (
    studentId: string,
    chargeId: string,
    paymentMethod?: PaymentMethod
  ) => void;
  onGenerateNextStudentCharge: (studentId: string) => void;
  onUpdateStudentMembershipSettings: (
    studentId: string,
    patch: {
      autoRenew?: boolean;
      paymentMethod?: PaymentMethod;
      status?: MembershipStatus;
      priceBRL?: number;
    }
  ) => void;
  onPreviewStudent?: (studentId: string) => void;
  gymQuota?: GymQuotaInfo;
  documentTemplates?: DocumentTemplatesConfig;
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
  membershipPlans,
  pixConfig,
  gymClasses,
  onAddGymClass,
  onDeleteGymClass,
  onSaveAnamnesis,
  onUpdatePixConfig,
  onUpdateOwnerName,
  onUpdateGymName,
  companyProfile,
  onUpdateCompanyProfile,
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
  auditLogs = [],
  onResetStudentPassword,
  onResetTrainerPassword,
  onUpdateMembershipPlan,
  onEnrollOrChangeStudentPlan,
  onMarkChargePaid,
  onGenerateNextStudentCharge,
  onUpdateStudentMembershipSettings,
  onPreviewStudent,
  gymQuota,
  documentTemplates,
}) => {
  const [ownerSection, setOwnerSection] = useState<'team' | 'plans' | 'classes' | 'audit'>('team');
  const [showCompanyDetails, setShowCompanyDetails] = useState(false);
  const [anamnesisStudent, setAnamnesisStudent] = useState<Student | null>(null);
  const [clsTitle, setClsTitle] = useState('');
  const [clsModality, setClsModality] = useState<ClassModality>('CrossTraining');
  const [clsDay, setClsDay] = useState('Seg / Qua / Sex');
  const [clsTime, setClsTime] = useState('18:30');
  const [clsTrainer, setClsTrainer] = useState(trainers[0]?.name || 'Treinador');
  const [clsCapacity, setClsCapacity] = useState('14');
  const [clsWod, setClsWod] = useState('');

  const handleExportFinanceCSV = () => {
    const header = [
      'Matricula',
      'Aluno',
      'CPF',
      'Plano',
      'Valor Ciclo (R$)',
      'Status',
      'Proxima Cobranca',
      'Total Pago (R$)',
      'Total Em Aberto (R$)',
    ];
    const rows = students.map((st) => {
      const m = st.membership;
      const plan = m ? getPlanById(membershipPlans, m.planId) : null;
      const paid = (m?.charges || [])
        .filter((c) => c.status === 'pago')
        .reduce((acc, c) => acc + c.amountBRL, 0);
      const open = (m?.charges || [])
        .filter((c) => c.status === 'pendente' || c.status === 'atrasado')
        .reduce((acc, c) => acc + c.amountBRL, 0);
      return [
        m?.enrollmentCode || '-',
        st.name,
        st.cpf || '-',
        plan?.name || 'Sem plano',
        m ? m.priceBRL.toFixed(2).replace('.', ',') : '0,00',
        m ? getStatusLabel(m.status) : 'Sem matricula',
        m ? formatDateBR(m.nextBillingDateISO) : '-',
        paid.toFixed(2).replace('.', ','),
        open.toFixed(2).replace('.', ','),
      ];
    });
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';'))
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-financeiro-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clsTitle.trim()) return;
    onAddGymClass({
      title: clsTitle.trim(),
      modality: clsModality,
      dayLabel: clsDay.trim() || 'Seg a Sex',
      time: clsTime || '18:00',
      trainerName: clsTrainer || trainers[0]?.name || 'Treinador',
      capacity: Math.max(2, parseInt(clsCapacity, 10) || 12),
      wodDescription: clsWod.trim() || undefined,
    });
    setClsTitle('');
    setClsWod('');
  };
  const [userType, setUserType] = useState<'trainer' | 'student'>('student');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('123456');
  const [cpf, setCpf] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [address, setAddress] = useState('');
  const [cpfError, setCpfError] = useState<string | null>(null);
  const [duplicateTarget, setDuplicateTarget] = useState<
    { kind: 'student'; record: Student } | { kind: 'trainer'; record: TrainerAccount } | null
  >(null);
  const [assignedTrainerId, setAssignedTrainerId] = useState(trainers[0]?.id || 'trainer-1');
  const [specialty, setSpecialty] = useState('Personal Trainer');
  const [cref, setCref] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [goal, setGoal] = useState<Student['goal']>('Hipertrofia');
  const [level, setLevel] = useState<Student['level']>('Iniciante');
  const [weight, setWeight] = useState('72');
  const [notes, setNotes] = useState('');
  const [newStudentPlanId, setNewStudentPlanId] = useState<BillingCycle>('mensal');
  const [newStudentPaidNow, setNewStudentPaidNow] = useState(true);
  const [pendingAvatar, setPendingAvatar] = useState<string | undefined>(undefined);
  const [editingPlanId, setEditingPlanId] = useState<BillingCycle | null>(null);
  const [editingPlanPrice, setEditingPlanPrice] = useState('');
  const [membershipModalStudentId, setMembershipModalStudentId] = useState<string | null>(null);
  const [pixKeyInput, setPixKeyInput] = useState(pixConfig.pixKey);
  const [pixCityInput, setPixCityInput] = useState(pixConfig.merchantCity);
  const [pixSaved, setPixSaved] = useState(false);
  const [asaasStatus, setAsaasStatus] = useState<{
    configured: boolean;
    environment?: string;
    webhookProtected?: boolean;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/payments/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.configured === 'boolean') {
          setAsaasStatus(data);
        }
      })
      .catch(() => {
        if (!cancelled) setAsaasStatus({ configured: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const todayCheckInsCount = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return students.filter((s) =>
      (s.checkIns || []).some((c) => c.dateISO.slice(0, 10) === today)
    ).length;
  }, [students]);

  const membershipModalStudent = useMemo(
    () => students.find((s) => s.id === membershipModalStudentId) || null,
    [students, membershipModalStudentId]
  );

  const financialStats = useMemo(() => {
    let paidTotal = 0;
    let pendingTotal = 0;
    let mrrEstimate = 0;
    let activeCount = 0;

    for (const s of students) {
      const m = s.membership;
      if (!m) continue;
      if (m.status === 'ativa' || m.status === 'pendente') {
        activeCount += 1;
        mrrEstimate += getMonthlyEquivalentBRL(m.priceBRL, m.planId);
      }
      for (const ch of m.charges) {
        if (ch.status === 'pago') paidTotal += ch.amountBRL;
        if (ch.status === 'pendente' || ch.status === 'atrasado') {
          pendingTotal += ch.amountBRL;
        }
      }
    }
    return { paidTotal, pendingTotal, mrrEstimate, activeCount };
  }, [students]);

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
    if (!isCompleteCPF(cpf)) {
      setCpfError('CPF obrigatório (informe os 11 dígitos).');
      setDuplicateTarget(null);
      return;
    }
    if (userType === 'student' && gymQuota?.studentLimitReached) {
      setCpfError(
        `Limite de alunos do plano atingido (${gymQuota.currentStudents}/${gymQuota.maxStudents}). Fale com o administrador do sistema para ampliar seu plano.`
      );
      setDuplicateTarget(null);
      return;
    }
    if (userType === 'trainer' && gymQuota?.trainerLimitReached) {
      setCpfError(
        `Limite de treinadores do plano atingido (${gymQuota.currentTrainers}/${gymQuota.maxTrainers}). Fale com o administrador do sistema para ampliar seu plano.`
      );
      setDuplicateTarget(null);
      return;
    }
    if (userType === 'student') {
      const dupStudent = findBySameCPF(students, cpf);
      if (dupStudent) {
        setCpfError(
          `CPF já cadastrado para o aluno ${dupStudent.name}. Não é permitido duplicar cadastro de aluno — atualize os dados existentes.`
        );
        setDuplicateTarget({ kind: 'student', record: dupStudent });
        return;
      }
    } else {
      const dupTrainer = findBySameCPF(trainers, cpf);
      if (dupTrainer) {
        setCpfError(
          `CPF já cadastrado para o treinador ${dupTrainer.name}. Atualize os dados existentes.`
        );
        setDuplicateTarget({ kind: 'trainer', record: dupTrainer });
        return;
      }
    }
    setCpfError(null);
    setDuplicateTarget(null);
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
        cpf: formatCPF(cpf),
        birthDate: birthDate || undefined,
        address: address.trim() || undefined,
        specialty: specialty.trim() || 'Personal Trainer',
        cref: cref.trim() || undefined,
        avatarUrl: pendingAvatar,
      });
    } else {
      onAddStudent({
        name: name.trim(),
        username: finalUser,
        password: password.trim() || '1234',
        cpf: formatCPF(cpf),
        birthDate: birthDate || undefined,
        address: address.trim() || undefined,
        trainerId: assignedTrainerId || trainers[0]?.id || 'trainer-1',
        gender,
        goal,
        level,
        bodyWeightKg: Math.max(30, parseFloat(weight) || 70),
        notes: notes.trim(),
        avatarUrl: pendingAvatar,
        planId: newStudentPlanId,
        paidImmediately: newStudentPaidNow,
      });
    }
    setName('');
    setUsername('');
    setPassword(userType === 'trainer' ? '123456' : '1234');
    setCpf('');
    setBirthDate('');
    setAddress('');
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
          Painel do Proprietário • Equipe, alunos, matrículas e planos recorrentes
        </p>
        {gymQuota && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                gymQuota.studentLimitReached
                  ? 'bg-red-500/15 text-red-300 border-red-500/40'
                  : 'bg-neutral-950 text-neutral-300 border-neutral-800'
              }`}
            >
              Alunos: {gymQuota.currentStudents}/{gymQuota.maxStudents}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                gymQuota.trainerLimitReached
                  ? 'bg-red-500/15 text-red-300 border-red-500/40'
                  : 'bg-neutral-950 text-neutral-300 border-neutral-800'
              }`}
            >
              Treinadores: {gymQuota.currentTrainers}/{gymQuota.maxTrainers}
            </span>
          </div>
        )}
      </div>

      {/* Section Switcher */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-neutral-950 border border-neutral-800">
        <button
          type="button"
          onClick={() => setOwnerSection('team')}
          className={`py-2 rounded-xl text-[10px] sm:text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
            ownerSection === 'team'
              ? 'bg-orange-500 text-black'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5 shrink-0" />
          Equipe
        </button>
        <button
          type="button"
          onClick={() => setOwnerSection('plans')}
          className={`py-2 rounded-xl text-[10px] sm:text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
            ownerSection === 'plans'
              ? 'bg-orange-500 text-black'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5 shrink-0" />
          Financeiro
        </button>
        <button
          type="button"
          onClick={() => setOwnerSection('classes')}
          className={`py-2 rounded-xl text-[10px] sm:text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
            ownerSection === 'classes'
              ? 'bg-orange-500 text-black'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Flame className="w-3.5 h-3.5 shrink-0" />
          Aulas
        </button>
        <button
          type="button"
          onClick={() => setOwnerSection('audit')}
          className={`py-2 rounded-xl text-[10px] sm:text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
            ownerSection === 'audit'
              ? 'bg-orange-500 text-black'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          Auditoria
        </button>
      </div>

      {ownerSection === 'audit' ? (
        <AuditLogPanel logs={auditLogs} />
      ) : ownerSection === 'classes' ? (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateClass}
            className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2.5"
          >
            <h3 className="text-xs font-black uppercase tracking-wider text-orange-500 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" />
              Criar Aula Coletiva / WOD
            </h3>
            <input
              type="text"
              required
              value={clsTitle}
              onChange={(e) => setClsTitle(e.target.value)}
              placeholder="Nome da aula (ex: WOD CrossTraining Noite)"
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={clsModality}
                onChange={(e) => setClsModality(e.target.value as ClassModality)}
                className="px-2 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                <option value="CrossTraining">CrossTraining</option>
                <option value="WOD">WOD</option>
                <option value="Funcional">Funcional</option>
                <option value="HIIT">HIIT</option>
                <option value="Spinning">Spinning</option>
                <option value="Mobilidade">Mobilidade</option>
              </select>
              <input
                type="text"
                value={clsDay}
                onChange={(e) => setClsDay(e.target.value)}
                placeholder="Dias (ex: Seg/Qua)"
                className="px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              />
              <input
                type="time"
                value={clsTime}
                onChange={(e) => setClsTime(e.target.value)}
                className="px-2 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={clsTrainer}
                onChange={(e) => setClsTrainer(e.target.value)}
                className="col-span-2 px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                {trainers.map((t) => (
                  <option key={t.id} value={t.name}>
                    Prof: {t.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="2"
                max="60"
                value={clsCapacity}
                onChange={(e) => setClsCapacity(e.target.value)}
                placeholder="Vagas"
                className="px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              />
            </div>
            <textarea
              rows={2}
              value={clsWod}
              onChange={(e) => setClsWod(e.target.value)}
              placeholder="Descrição do WOD / Treino do dia (opcional)..."
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white resize-none focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black"
            >
              Publicar Horário na Agenda
            </button>
          </form>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 px-1">
              Turmas & Horários Ativos ({gymClasses.length})
            </h3>
            {gymClasses.map((cls) => {
              const enrolledNames = cls.enrolledStudentIds
                .map((id) => students.find((s) => s.id === id)?.name)
                .filter(Boolean);
              return (
                <div
                  key={cls.id}
                  className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-orange-500 text-black text-[9px] font-black uppercase">
                          {cls.modality}
                        </span>
                        <span className="text-[11px] font-black text-white">
                          {cls.dayLabel} • {cls.time}
                        </span>
                      </div>
                      <p className="text-sm font-black text-white mt-1">{cls.title}</p>
                      <p className="text-[10px] text-neutral-400">
                        Prof. {cls.trainerName} •{' '}
                        <strong className="text-orange-400">
                          {cls.enrolledStudentIds.length}/{cls.capacity} vagas
                        </strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGymClass(cls.id)}
                      className="p-1.5 rounded-lg bg-black border border-neutral-800 text-neutral-500 hover:text-red-400 shrink-0"
                      title="Excluir turma"
                      aria-label={`Excluir ${cls.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {cls.wodDescription && (
                    <p className="text-[11px] text-neutral-300 bg-black border border-neutral-900 rounded-xl p-2">
                      <strong className="text-orange-400">WOD:</strong> {cls.wodDescription}
                    </p>
                  )}
                  {enrolledNames.length > 0 && (
                    <p className="text-[10px] text-neutral-400">
                      Inscritos: <span className="text-white font-bold">{enrolledNames.join(', ')}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : ownerSection === 'plans' ? (
        <div className="space-y-4">
          {/* Financial Summary KPIs */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
              <p className="text-[10px] uppercase font-bold text-neutral-400 flex items-center gap-1">
                <Wallet className="w-3 h-3 text-orange-500" />
                Recebido
              </p>
              <p className="text-sm font-black text-white mt-1">
                {formatBRL(financialStats.paidTotal)}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
              <p className="text-[10px] uppercase font-bold text-neutral-400">
                Em Aberto
              </p>
              <p className="text-sm font-black text-orange-400 mt-1">
                {formatBRL(financialStats.pendingTotal)}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
              <p className="text-[10px] uppercase font-bold text-neutral-400">
                Equiv./Mês
              </p>
              <p className="text-sm font-black text-white mt-1">
                {formatBRL(financialStats.mrrEstimate)}
              </p>
            </div>
          </div>

          {/* Financial Export Actions (CSV / Print PDF) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportFinanceCSV}
              className="py-2.5 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 hover:border-orange-500 text-white text-[11px] font-black flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-orange-500" />
              Exportar CSV (Excel)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="py-2.5 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 hover:border-orange-500 text-white text-[11px] font-black flex items-center justify-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-orange-500" />
              Imprimir / Salvar PDF
            </button>
          </div>

          {/* Academy PIX Key Configuration */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdatePixConfig({
                pixKey: pixKeyInput.trim(),
                merchantName: gymName.trim() || 'CROSSTRAINING',
                merchantCity: pixCityInput.trim() || 'SAO PAULO',
              });
              setPixSaved(true);
              setTimeout(() => setPixSaved(false), 2000);
            }}
            className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-black uppercase tracking-wider text-orange-500">
                Chave PIX da Academia (QR Code Automático)
              </p>
              <span className="text-[10px] font-bold text-neutral-400">
                Check-ins hoje: <strong className="text-white">{todayCheckInsCount}</strong>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={pixKeyInput}
                onChange={(e) => setPixKeyInput(e.target.value)}
                placeholder="CPF, CNPJ, Email ou Celular PIX"
                className="col-span-2 px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
              <input
                type="text"
                value={pixCityInput}
                onChange={(e) => setPixCityInput(e.target.value)}
                placeholder="Cidade"
                className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-neutral-900 hover:bg-orange-500 hover:text-black border border-neutral-700 text-white text-[11px] font-black transition-colors"
            >
              {pixSaved ? 'Chave PIX Salva!' : 'Salvar Chave PIX para Cobranças'}
            </button>
          </form>

          {/* Asaas Automatic Billing Gateway Status Card */}
          <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-orange-400" />
                Gateway Asaas (Baixa Automática)
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  asaasStatus?.configured
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                    : 'bg-amber-500/15 border border-amber-500/30 text-amber-300'
                }`}
              >
                {asaasStatus?.configured
                  ? `Conectado (${asaasStatus.environment === 'sandbox' ? 'Sandbox' : 'Produção'})`
                  : 'PIX Nativo Ativo • Aguardando Chave'}
              </span>
            </div>
            {asaasStatus?.configured ? (
              <p className="text-[11px] text-neutral-300">
                Cobranças automáticas via API Asaas ativas. Webhook:{' '}
                <code className="text-orange-400">/api/payments/webhook</code>
                {asaasStatus.webhookProtected ? ' (token validado).' : '.'}
              </p>
            ) : (
              <div className="space-y-1.5 text-[11px] text-neutral-400">
                <p>
                  As rotas <code className="text-neutral-200">/api/payments/create-charge</code> e{' '}
                  <code className="text-neutral-200">/api/payments/webhook</code> já estão prontas. Para ativar baixa automática:
                </p>
                <div className="p-2.5 rounded-xl bg-black border border-neutral-800 font-mono text-[10px] text-neutral-300 space-y-0.5">
                  <div>1. Vercel → Settings → Environment Variables:</div>
                  <div className="text-orange-400">ASAAS_API_KEY=&lt;sua-chave-asaas&gt;</div>
                  <div className="text-orange-400">ASAAS_SANDBOX=false</div>
                  <div className="text-orange-400">ASAAS_WEBHOOK_TOKEN=&lt;token-secreto&gt;</div>
                  <div className="pt-1 text-neutral-400">
                    2. No painel Asaas, aponte o webhook para{' '}
                    <span className="text-white">/api/payments/webhook</span>.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 6 Membership Plans Catalog */}
          <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-orange-500 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" />
                Planos da Academia (Cobrança por Ciclo)
              </h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Cada plano cobra 1 única vez por período (ex.: Trimestral cobra apenas a cada 3 meses, Anual apenas a cada 12 meses).
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {membershipPlans.map((plan) => {
                const enrolledCount = students.filter(
                  (s) => s.membership?.planId === plan.id
                ).length;
                const isEditing = editingPlanId === plan.id;

                return (
                  <div
                    key={plan.id}
                    className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black text-white">
                        {plan.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md bg-neutral-900 text-[9px] font-bold text-neutral-300">
                        {enrolledCount} {enrolledCount === 1 ? 'aluno' : 'alunos'}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="flex items-center gap-1 pt-0.5">
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          value={editingPlanPrice}
                          onChange={(e) => setEditingPlanPrice(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') setEditingPlanId(null);
                          }}
                          className="w-full min-w-0 px-2 py-1 rounded-lg bg-neutral-950 border border-orange-500 text-xs font-bold text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const val = parseFloat(editingPlanPrice.replace(',', '.'));
                            if (!Number.isNaN(val) && val > 0) {
                              onUpdateMembershipPlan(plan.id, { priceBRL: val });
                            }
                            setEditingPlanId(null);
                          }}
                          className="p-1.5 rounded-lg bg-orange-500 text-black shrink-0"
                          title="Salvar valor"
                          aria-label="Salvar valor"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPlanId(null)}
                          className="p-1.5 rounded-lg bg-neutral-900 text-neutral-400 hover:text-white shrink-0"
                          title="Cancelar edição"
                          aria-label="Cancelar edição"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-black text-orange-400">
                          {formatBRL(plan.priceBRL)}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPlanId(plan.id);
                            setEditingPlanPrice(String(plan.priceBRL));
                          }}
                          className="p-1 rounded-lg text-neutral-400 hover:text-orange-400"
                          title={`Editar preço do plano ${plan.name}`}
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <p className="text-[10px] font-bold text-neutral-300">
                      {plan.recurrenceLabel}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Student Enrollments & Recurring Billing List */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 px-1">
              Matrículas & Cobranças dos Alunos ({students.length})
            </h3>
            {students.map((st) => {
              const m = st.membership;
              const plan = m ? getPlanById(membershipPlans, m.planId) : null;
              return (
                <div
                  key={st.id}
                  className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-black text-white truncate">
                        {st.name}
                      </p>
                      {m && plan ? (
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          <span className="font-mono text-neutral-300">
                            {m.enrollmentCode}
                          </span>{' '}
                          • Plano{' '}
                          <span className="text-orange-400 font-bold">
                            {plan.name}
                          </span>{' '}
                          ({formatBRL(m.priceBRL)} • {plan.recurrenceLabel})
                        </p>
                      ) : (
                        <p className="text-[10px] text-neutral-500 mt-0.5">
                          Sem plano vinculado
                        </p>
                      )}
                    </div>
                    {m && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0 ${getStatusBadgeClasses(
                          m.status
                        )}`}
                      >
                        {getStatusLabel(m.status)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-neutral-900">
                    <span className="text-[10px] text-neutral-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-orange-500" />
                      {m
                        ? `Próxima cobrança: ${formatDateBR(m.nextBillingDateISO)}`
                        : 'Configure o plano'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {m && (m.status === 'pendente' || m.status === 'atrasada') && (() => {
                        const openCharge = m.charges.find(
                          (c) => c.status === 'atrasado' || c.status === 'pendente'
                        );
                        if (!openCharge) return null;
                        const pixCode = pixConfig.pixKey
                          ? generatePixPayload({
                              pixKey: pixConfig.pixKey,
                              merchantName: pixConfig.merchantName,
                              merchantCity: pixConfig.merchantCity,
                              amountBRL: openCharge.amountBRL,
                              txId: m.enrollmentCode,
                              description: openCharge.cycleLabel,
                            })
                          : '';
                        const msg = `Olá ${st.name}! Lembrete da sua matrícula (${m.enrollmentCode}) na ${gymName}:\nPlano: ${openCharge.cycleLabel}\nValor: ${formatBRL(openCharge.amountBRL)}\nVencimento: ${formatDateBR(openCharge.dueDateISO)}${pixCode ? `\n\nPIX Copia e Cola:\n${pixCode}` : ''}`;
                        return (
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(msg)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1.5 rounded-xl bg-neutral-900 border border-neutral-700 hover:border-orange-500 text-white text-[10px] font-black flex items-center gap-1"
                            title="Enviar cobrança no WhatsApp"
                          >
                            <MessageCircle className="w-3 h-3 text-orange-500" />
                            WhatsApp
                          </a>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => setMembershipModalStudentId(st.id)}
                        className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-[10px] font-black flex items-center gap-1"
                      >
                        <CreditCard className="w-3 h-3" />
                        {m ? 'Gerenciar' : 'Matricular'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>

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

        {/* Expandable Full Company / Business Profile (CNPJ, Legal Name, Address, Contacts) */}
        {companyProfile && onUpdateCompanyProfile && (
          <div className="pt-2 border-t border-neutral-800/80 space-y-2.5">
            <button
              type="button"
              onClick={() => setShowCompanyDetails((v) => !v)}
              className="w-full flex items-center justify-between text-[11px] font-black text-orange-400 hover:text-orange-300"
            >
              <span>
                Dados da Empresa (CNPJ, Razão Social, Endereço)
                {companyProfile.cnpj ? ` • ${companyProfile.cnpj}` : ' • Completar'}
              </span>
              <span className="text-[10px] text-neutral-400">
                {showCompanyDetails ? 'Ocultar ▲' : 'Editar ▼'}
              </span>
            </button>

            {showCompanyDetails && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-neutral-400">Razão Social</label>
                  <input
                    type="text"
                    value={companyProfile.companyLegalName || ''}
                    onChange={(e) =>
                      onUpdateCompanyProfile({ companyLegalName: e.target.value })
                    }
                    placeholder="Ex: Academia CrossTraining Santana LTDA"
                    className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">CNPJ</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={companyProfile.cnpj || ''}
                    onChange={(e) =>
                      onUpdateCompanyProfile({ cnpj: formatCNPJ(e.target.value) })
                    }
                    placeholder="00.000.000/0000-00"
                    className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">
                    Inscrição Estadual / Municipal
                  </label>
                  <input
                    type="text"
                    value={companyProfile.stateRegistration || ''}
                    onChange={(e) =>
                      onUpdateCompanyProfile({ stateRegistration: e.target.value })
                    }
                    placeholder="Opcional ou Isento"
                    className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">
                    Telefone / WhatsApp Comercial
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={companyProfile.gymPhone || ''}
                    onChange={(e) =>
                      onUpdateCompanyProfile({ gymPhone: formatPhoneBR(e.target.value) })
                    }
                    placeholder="(00) 99999-9999"
                    className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">
                    E-mail Corporativo
                  </label>
                  <input
                    type="email"
                    value={companyProfile.gymEmail || ''}
                    onChange={(e) =>
                      onUpdateCompanyProfile({ gymEmail: e.target.value })
                    }
                    placeholder="contato@academia.com.br"
                    className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-neutral-400">Instagram / Site</label>
                  <input
                    type="text"
                    value={companyProfile.gymInstagram || ''}
                    onChange={(e) =>
                      onUpdateCompanyProfile({ gymInstagram: e.target.value })
                    }
                    placeholder="@sua_academia"
                    className="mt-0.5 w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <AddressWithCepField
                    compact
                    cep={companyProfile.gymZipCode || ''}
                    onChangeCep={(gymZipCode) => onUpdateCompanyProfile({ gymZipCode })}
                    address={companyProfile.gymAddress || ''}
                    onChangeAddress={(gymAddress) => onUpdateCompanyProfile({ gymAddress })}
                    addressLabel="Endereço da Academia (Rua, Nº, Bairro, Cidade/UF)"
                  />
                </div>
              </div>
            )}
          </div>
        )}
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

        {/* Mandatory CPF, Birth Date & Address */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <input
              type="text"
              inputMode="numeric"
              required
              value={cpf}
              onChange={(e) => {
                setCpf(formatCPF(e.target.value));
                setCpfError(null);
              }}
              placeholder="CPF *"
              maxLength={14}
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
            />
            {cpfError && (
              <div className="mt-1 p-2 rounded-xl bg-amber-500/15 border border-amber-500/40 space-y-1.5">
                <p className="text-[10px] font-bold text-amber-300 leading-snug">{cpfError}</p>
                {duplicateTarget && (
                  <button
                    type="button"
                    onClick={() => {
                      if (duplicateTarget.kind === 'student') {
                        setEditingStudent(duplicateTarget.record);
                      } else {
                        setEditingTrainer(duplicateTarget.record);
                      }
                      setCpfError(null);
                      setDuplicateTarget(null);
                    }}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-black text-[10px] font-black transition-colors"
                  >
                    Atualizar dados de {duplicateTarget.record.name}
                  </button>
                )}
              </div>
            )}
          </div>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            title="Data de Nascimento"
            className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
          />
        </div>
        <AddressWithCepField
          compact
          address={address}
          onChangeAddress={setAddress}
          addressLabel="Endereço (Rua, Nº, Bairro, Cidade/UF)"
        />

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
            <div className="p-3 rounded-xl bg-black border border-neutral-800 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-orange-400 block">
                Plano de Matrícula (Cobrança por Ciclo)
              </label>
              <select
                value={newStudentPlanId}
                onChange={(e) => setNewStudentPlanId(e.target.value as BillingCycle)}
                className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-bold text-white"
              >
                {membershipPlans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatBRL(p.priceBRL)} ({p.recurrenceLabel})
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-[11px] text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newStudentPaidNow}
                  onChange={(e) => setNewStudentPaidNow(e.target.checked)}
                  className="accent-orange-500"
                />
                1ª cobrança do ciclo já paga na matrícula
              </label>
            </div>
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
              className={`p-3 rounded-2xl bg-neutral-950 border space-y-2.5 ${
                isAct ? 'border-orange-500' : 'border-neutral-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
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
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-white truncate">{st.name}</p>
                    <p className="text-[10px] text-neutral-400 truncate">
                      Login: <span className="font-mono text-orange-400">{st.username}</span> •{' '}
                      {st.goal}
                      {st.membership && (
                        <>
                          {' '}
                          •{' '}
                          <span className="text-white font-bold">
                            {getPlanById(membershipPlans, st.membership.planId).name}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectStudent(st.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black shrink-0 ${
                    isAct
                      ? 'bg-orange-500 text-black'
                      : 'bg-neutral-900 text-white border border-neutral-800'
                  }`}
                >
                  {isAct ? 'Ativo' : 'Selecionar'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-900">
                <select
                  value={st.trainerId}
                  onChange={(e) => onAssignStudentTrainer(st.id, e.target.value)}
                  className="min-w-0 flex-1 max-w-[165px] px-2 py-1 rounded-lg bg-black border border-neutral-800 text-[10px] text-neutral-300 truncate"
                >
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>
                      Prof: {t.name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 shrink-0">
                  {onPreviewStudent && (
                    <button
                      type="button"
                      onClick={() => onPreviewStudent(st.id)}
                      className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-white hover:border-orange-500 hover:text-orange-400"
                      title="Ver tela exata deste aluno"
                      aria-label={`Ver tela de ${st.name}`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setAnamnesisStudent(st)}
                    className={`p-1.5 rounded-lg border ${
                      st.anamnesis?.acceptedTerms
                        ? 'bg-orange-500/15 border-orange-500/40 text-orange-400'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-orange-400'
                    }`}
                    title={
                      st.anamnesis?.acceptedTerms
                        ? 'Anamnese / PAR-Q preenchida'
                        : 'Preencher Anamnese / PAR-Q'
                    }
                    aria-label={`Anamnese de ${st.name}`}
                  >
                    <HeartPulse className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMembershipModalStudentId(st.id)}
                    className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-orange-400 hover:bg-orange-500 hover:text-black"
                    title="Plano, matrícula e cobranças"
                    aria-label={`Cobranças de ${st.name}`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingStudent(st)}
                    className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-orange-400"
                    title="Editar dados do aluno"
                    aria-label={`Editar ${st.name}`}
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
                    aria-label={`Redefinir senha de ${st.name}`}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                  </button>
                  {students.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteStudent(st.id)}
                      className="p-1.5 text-neutral-500 hover:text-orange-500"
                      title="Excluir aluno"
                      aria-label={`Excluir ${st.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Per-student YouTube Video Visibility Toggles (Owner/Gestor control) */}
              <div className="pt-2 border-t border-neutral-800/70 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold text-neutral-500">Vídeos p/ aluno:</span>
                <label className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black border border-neutral-800 text-[10px] font-bold text-neutral-300 cursor-pointer hover:border-orange-500/50">
                  <input
                    type="checkbox"
                    checked={Boolean(st.videoPermissions?.allowYoutubeEmbed)}
                    onChange={(e) =>
                      onUpdateStudent(st.id, {
                        videoPermissions: {
                          ...st.videoPermissions,
                          allowYoutubeEmbed: e.target.checked,
                        },
                      })
                    }
                    className="w-3 h-3 accent-orange-500"
                  />
                  Vídeo embutido
                </label>
                <label className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black border border-neutral-800 text-[10px] font-bold text-neutral-300 cursor-pointer hover:border-orange-500/50">
                  <input
                    type="checkbox"
                    checked={Boolean(st.videoPermissions?.allowYoutubeSearch)}
                    onChange={(e) =>
                      onUpdateStudent(st.id, {
                        videoPermissions: {
                          ...st.videoPermissions,
                          allowYoutubeSearch: e.target.checked,
                        },
                      })
                    }
                    className="w-3 h-3 accent-orange-500"
                  />
                  Busca YouTube
                </label>
              </div>
            </div>
          );
        })}
      </div>
        </>
      )}

      {membershipModalStudent && (
        <MembershipModal
          student={membershipModalStudent}
          plans={membershipPlans}
          pixConfig={pixConfig}
          companyProfile={companyProfile}
          appLogoUrl={appLogoUrl}
          documentTemplates={documentTemplates}
          onClose={() => setMembershipModalStudentId(null)}
          onEnrollOrChangePlan={onEnrollOrChangeStudentPlan}
          onMarkChargePaid={onMarkChargePaid}
          onGenerateNextCharge={onGenerateNextStudentCharge}
          onUpdateSettings={onUpdateStudentMembershipSettings}
        />
      )}

      {anamnesisStudent && (
        <AnamnesisModal
          student={anamnesisStudent}
          onSave={(rec) => {
            onSaveAnamnesis(anamnesisStudent.id, rec);
            setAnamnesisStudent(null);
          }}
          onClose={() => setAnamnesisStudent(null)}
        />
      )}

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
          existingStudents={students}
          canReassignTrainer
          showVideoPermissions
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
          existingTrainers={trainers}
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
