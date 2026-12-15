import React, { useState } from 'react';
import {
  Code2,
  Users,
  Palette,
  UserPlus,
  Camera,
  Trash2,
  RotateCcw,
  Check,
  Sparkles,
  Layout,
  Type,
  Image as ImageIcon,
  Lock,
  KeyRound,
  Pencil,
  Eye,
  Building2,
  TrendingUp,
  Copy,
  ExternalLink,
  Megaphone,
  ShieldCheck,
  QrCode,
  Sliders,
  FileText,
} from 'lucide-react';
import {
  AppThemeConfig,
  AuditLogEntry,
  CustomAnatomyModels,
  DocumentTemplatesConfig,
  GymTenant,
  OwnerAccount,
  PixConfig,
  SaaSBillingCharge,
  SaaSConfig,
  SaaSPlanTier,
  Student,
  TrainerAccount,
  UserProfile,
} from '../types';
import { formatBRL } from '../utils/billing';
import { ImageEditorModal } from './ImageEditorModal';
import { ResetPasswordModal } from './ResetPasswordModal';
import { EditStudentModal, EditTrainerModal } from './EditUserModal';
import { LoginStudioPanel } from './LoginStudioPanel';
import { AuditLogPanel } from './AuditLogPanel';
import { AddressWithCepField } from './AddressWithCepField';
import { DevOwnersManager } from './DevOwnersManager';
import { SaaSGymBillingModal } from './SaaSGymBillingModal';
import { DocumentsStudioPanel } from './DocumentsStudioPanel';
import { DEFAULT_DOCUMENT_TEMPLATES } from '../utils/documentTemplates';
import { formatCPF, isCompleteCPF, findBySameCPF } from '../utils/cpf';
import {
  evaluate603010Contrast,
  generate603010FromImpact,
} from '../utils/brandColor603010';
import { buildGymShareUrl } from '../lib/supabase';

interface DeveloperTabProps {
  trainers: TrainerAccount[];
  activeTrainer: TrainerAccount;
  students: Student[];
  activeStudent: Student;
  gymName: string;
  devUsername: string;
  devPassword: string;
  ownerUsername: string;
  ownerPassword: string;
  theme: AppThemeConfig;
  onUpdateDevCredentials: (u: string, p: string) => void;
  onUpdateOwnerCredentials: (u: string, p: string) => void;
  owners?: OwnerAccount[];
  onAddOwner?: (owner: Omit<OwnerAccount, 'id' | 'createdAtISO'>) => {
    ok: boolean;
    error?: string;
  };
  onUpdateOwner?: (
    ownerId: string,
    patch: Partial<
      Pick<
        OwnerAccount,
        'name' | 'username' | 'cpf' | 'phone' | 'email' | 'gymName' | 'gymId' | 'alsoTrainer' | 'specialty' | 'cref'
      >
    >
  ) => { ok: boolean; error?: string };
  onResetOwnerPassword?: (ownerId: string, newPass: string, forceChange: boolean) => void;
  onDeleteOwner?: (ownerId: string) => void;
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
  onAssignStudentTrainer: (studentId: string, trainerId: string) => void;
  onUpdateStudent: (studentId: string, patch: Partial<Student>) => void;
  onUpdateStudentAvatar: (studentId: string, url: string | undefined) => void;
  onDeleteStudent: (id: string) => void;
  auditLogs?: AuditLogEntry[];
  onResetStudentPassword: (studentId: string, newPass: string, forceChange: boolean) => void;
  onResetTrainerPassword: (trainerId: string, newPass: string, forceChange: boolean) => void;
  onUpdateGymName: (name: string) => void;
  onUpdateTheme: (patch: Partial<AppThemeConfig>) => void;
  onUpdateCustomAnatomy: (slot: keyof CustomAnatomyModels, url: string | undefined) => void;
  onResetTheme: () => void;
  onPreviewStudent?: (studentId: string) => void;
  saasConfig: SaaSConfig;
  onToggleMultiGym: (enabled: boolean) => void;
  onAddGymTenant: (tenant: Omit<GymTenant, 'id' | 'createdAtISO'>) => void;
  onUpdateGymTenant: (
    gymId: string,
    patch: Partial<
      Pick<
        GymTenant,
        | 'name'
        | 'city'
        | 'ownerUsername'
        | 'ownerPhone'
        | 'planTier'
        | 'monthlyPriceBRL'
        | 'maxStudents'
        | 'maxTrainers'
        | 'billingDay'
        | 'status'
      >
    >
  ) => void;
  onUpdateGymTenantStatus: (gymId: string, status: GymTenant['status']) => void;
  onDeleteGymTenant: (gymId: string) => void;
  onUpdateDevPixConfig: (patch: Partial<PixConfig>) => void;
  onGenerateGymSaaSCharge: (
    gymId: string,
    custom?: { amountBRL?: number; monthLabel?: string; dueDateISO?: string }
  ) => SaaSBillingCharge | null;
  onMarkGymSaaSChargeStatus: (
    gymId: string,
    chargeId: string,
    status: SaaSBillingCharge['status']
  ) => void;
  onDeleteGymSaaSCharge: (gymId: string, chargeId: string) => void;
  companyProfile?: UserProfile;
  onUpdateDocumentTemplates?: (patch: Partial<DocumentTemplatesConfig>) => void;
}

type DevSection = 'users' | 'visual' | 'login' | 'anatomy' | 'saas' | 'docs' | 'audit';

const SAAS_TIERS: {
  id: SaaSPlanTier;
  name: string;
  priceBRL: number;
  maxStudents: number;
  subtitle: string;
  pitch: string;
}[] = [
  {
    id: 'personal',
    name: 'Personal Trainer',
    priceBRL: 29.9,
    maxStudents: 999,
    subtitle: 'Alunos ilimitados • 1 treinador',
    pitch: 'Mais barato que MFIT (R$ 39,90) com 3D + Avaliação + PIX',
  },
  {
    id: 'estudio',
    name: 'Estúdio / Box',
    priceBRL: 89.9,
    maxStudents: 80,
    subtitle: 'Até 80 alunos • até 3 treinadores',
    pitch: 'Abaixo de R$ 100 — decisão rápida para estúdios e boxes',
  },
  {
    id: 'academia_pro',
    name: 'Academia Pro',
    priceBRL: 149.9,
    maxStudents: 200,
    subtitle: 'Até 200 alunos • treinadores ilimitados',
    pitch: 'Metade do preço da Tecnofit, com Aulas/WOD + Financeiro',
  },
  {
    id: 'white_label',
    name: 'White-Label (Marca Própria)',
    priceBRL: 249.9,
    maxStudents: 400,
    subtitle: 'Até 400 alunos • logo, cores e domínio próprios',
    pitch: 'Concorrente cobra R$ 789/ano só pela marca própria',
  },
];

const PALETTE_PRESETS = [
  { name: 'Preto & Laranja (Padrão)', accent: '#FF6B00', bg: '#000000', surface: '#0A0A0A' },
  { name: 'Preto & Vermelho Pro', accent: '#EF4444', bg: '#000000', surface: '#0C0A0A' },
  { name: 'Preto & Verde Neon', accent: '#22C55E', bg: '#000000', surface: '#080C0A' },
  { name: 'Preto & Dourado', accent: '#F59E0B', bg: '#000000', surface: '#0C0B08' },
  { name: 'Obsidian & Azul', accent: '#3B82F6', bg: '#050810', surface: '#0B1120' },
  { name: 'Roxo Power', accent: '#A855F7', bg: '#07050D', surface: '#120C1F' },
  { name: 'Rosa Fitness', accent: '#EC4899', bg: '#0A0508', surface: '#170B12' },
  { name: 'Ciano Elétrico', accent: '#06B6D4', bg: '#040B0D', surface: '#09161A' },
  { name: 'Grafite & Lima', accent: '#84CC16', bg: '#090A08', surface: '#141712' },
  { name: 'Esmeralda Studio', accent: '#10B981', bg: '#050B09', surface: '#0B1914' },
  { name: 'Vinho / Bordô', accent: '#E11D48', bg: '#0C0608', surface: '#190B10' },
  { name: 'Titânio & Prata', accent: '#E5E7EB', bg: '#09090B', surface: '#18181B' },
  { name: 'Marinho & Amarelo', accent: '#FACC15', bg: '#060B18', surface: '#0E172E' },
  { name: 'Índigo Tech', accent: '#6366F1', bg: '#060714', surface: '#10132B' },
];

const QUICK_COLOR_GRID = [
  '#FF6B00', '#F97316', '#F59E0B', '#FACC15', '#84CC16', '#22C55E',
  '#10B981', '#14B8A6', '#06B6D4', '#0EA5E9', '#3B82F6', '#6366F1',
  '#8B5CF6', '#A855F7', '#D946EF', '#EC4899', '#F43F5E', '#EF4444',
  '#FFFFFF', '#D4D4D8', '#71717A', '#18181B', '#0A0A0A', '#000000',
];

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

const FONTS: AppThemeConfig['fontFamily'][] = [
  'Inter',
  'Montserrat',
  'Space Grotesk',
  'Oswald',
  'Roboto',
];

export const DeveloperTab: React.FC<DeveloperTabProps> = ({
  trainers,
  activeTrainer,
  students,
  activeStudent,
  gymName,
  devUsername,
  devPassword: _devPassword,
  ownerUsername: _ownerUsername,
  ownerPassword: _ownerPassword,
  theme,
  onUpdateDevCredentials,
  onUpdateOwnerCredentials: _onUpdateOwnerCredentials,
  owners = [],
  onAddOwner,
  onUpdateOwner,
  onResetOwnerPassword,
  onDeleteOwner,
  onSelectTrainer,
  onAddTrainer,
  onUpdateTrainer,
  onDeleteTrainer,
  onSelectStudent,
  onAddStudent,
  onAssignStudentTrainer,
  onUpdateStudent,
  onUpdateStudentAvatar,
  onDeleteStudent,
  auditLogs = [],
  onResetStudentPassword,
  onResetTrainerPassword,
  onUpdateGymName,
  onUpdateTheme,
  onUpdateCustomAnatomy,
  onResetTheme,
  onPreviewStudent,
  saasConfig,
  onToggleMultiGym,
  onAddGymTenant,
  onUpdateGymTenant,
  onUpdateGymTenantStatus,
  onDeleteGymTenant,
  onUpdateDevPixConfig,
  onGenerateGymSaaSCharge,
  onMarkGymSaaSChargeStatus,
  onDeleteGymSaaSCharge,
  companyProfile,
  onUpdateDocumentTemplates,
}) => {
  const [section, setSection] = useState<DevSection>('users');

  // Create user state (Trainer or Student)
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
  const [pendingAvatar, setPendingAvatar] = useState<string | undefined>(undefined);

  // Image Editor state
  const [editorConfig, setEditorConfig] = useState<{
    title: string;
    initialUrl?: string;
    shape: 'circle' | 'square' | 'portrait';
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

  // SaaS Multi-Gym (Stand-by) & Simulator state
  const [newGymName, setNewGymName] = useState('');
  const [newGymCity, setNewGymCity] = useState('');
  const [newGymOwner, setNewGymOwner] = useState('');
  const [newGymTier, setNewGymTier] = useState<SaaSPlanTier>('academia_pro');
  const [simGyms, setSimGyms] = useState(10);
  const [simTicket, setSimTicket] = useState(149.9);
  const [simInfra, setSimInfra] = useState<'vps' | 'supabase_pro'>('supabase_pro');
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [copiedGymId, setCopiedGymId] = useState<string | null>(null);
  const [activeSaaSGymModal, setActiveSaaSGymModal] = useState<{
    gymId: string;
    tab: 'config' | 'billing';
  } | null>(null);
  const [devPixSaved, setDevPixSaved] = useState(false);

  const devPixConfig: PixConfig = saasConfig.devPixConfig || {
    pixKey: '',
    merchantName: 'CROSSTRAINING SAAS',
    merchantCity: 'SAO PAULO',
  };

  const handleCopyGymLink = (gymId: string) => {
    const tenantId = gymId === 'default' ? 'gym-default' : gymId;
    const url = buildGymShareUrl(tenantId);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedGymId(gymId);
    setTimeout(() => setCopiedGymId(null), 2200);
  };

  // Interactive Variable Color Studio state
  const [colorTarget, setColorTarget] = useState<'accentColor' | 'backgroundColor' | 'surfaceColor'>('accentColor');
  const [pickerHue, setPickerHue] = useState(25);
  const [pickerSat, setPickerSat] = useState(100);
  const [pickerLight, setPickerLight] = useState(50);

  const applyHslColor = (h: number, s: number, l: number) => {
    setPickerHue(h);
    setPickerSat(s);
    setPickerLight(l);
    const hex = hslToHex(h, s, l);
    onUpdateTheme({ [colorTarget]: hex });
  };

  const handleCreateGymTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGymName.trim()) return;
    const tier = SAAS_TIERS.find((t) => t.id === newGymTier) || SAAS_TIERS[2];
    onAddGymTenant({
      name: newGymName.trim(),
      city: newGymCity.trim() || undefined,
      ownerUsername:
        newGymOwner.trim().toLowerCase() ||
        newGymName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '')
          .slice(0, 12) ||
        'gestor',
      planTier: tier.id,
      monthlyPriceBRL: tier.priceBRL,
      maxStudents: tier.maxStudents,
      status: saasConfig.multiGymEnabled ? 'trial' : 'standby',
    });
    setNewGymName('');
    setNewGymCity('');
    setNewGymOwner('');
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!isCompleteCPF(cpf)) {
      setCpfError('CPF obrigatório (informe os 11 dígitos).');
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
          <Code2 className="w-5 h-5 text-orange-500" />
          Modo Desenvolvedor
        </h1>
        <p className="text-xs text-neutral-400">
          Acesso total exclusivo • Visível somente autenticado como Dev
        </p>
      </div>

      {/* Dev Master Password + Full Multi-Owner Manager */}
      {onAddOwner && onUpdateOwner && onResetOwnerPassword && onDeleteOwner && (
        <DevOwnersManager
          devUsername={devUsername}
          gymName={gymName}
          gyms={saasConfig.gyms}
          owners={owners}
          onUpdateDevCredentials={onUpdateDevCredentials}
          onAddOwner={onAddOwner}
          onUpdateOwner={onUpdateOwner}
          onResetOwnerPassword={onResetOwnerPassword}
          onDeleteOwner={onDeleteOwner}
        />
      )}

      {/* Sub-Navigation */}
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-1 p-1 rounded-2xl bg-neutral-950 border border-neutral-800">
        {[
          { id: 'users' as DevSection, label: 'Usuários', icon: Users },
          { id: 'visual' as DevSection, label: 'Visual', icon: Palette },
          { id: 'login' as DevSection, label: 'Login', icon: Lock },
          { id: 'anatomy' as DevSection, label: '3D', icon: ImageIcon },
          { id: 'saas' as DevSection, label: 'SaaS', icon: Building2 },
          { id: 'docs' as DevSection, label: 'Docs', icon: FileText },
          { id: 'audit' as DevSection, label: 'Auditoria', icon: ShieldCheck },
        ].map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`py-2 rounded-xl text-[10px] font-black flex items-center justify-center gap-1 transition-colors ${
                active ? 'bg-orange-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ================= SECTION: AUDIT LOG ================= */}
      {section === 'audit' && <AuditLogPanel logs={auditLogs} />}

      {/* ================= SECTION: LOGIN STUDIO ================= */}
      {section === 'login' && (
        <LoginStudioPanel
          theme={theme}
          gymName={gymName}
          onUpdateTheme={onUpdateTheme}
        />
      )}

      {/* ================= SECTION 1: USERS (TRAINERS & STUDENTS) ================= */}
      {section === 'users' && (
        <div className="space-y-4">
          {/* Create New User Card */}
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

            {/* Avatar Picker with Mini Image Editor */}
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
                      ? 'Nome do Treinador (ex: Prof. Carlos)'
                      : 'Nome do Aluno (ex: Ana Paula)'
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
                />
                <p className="text-[10px] text-neutral-500 mt-1">
                  Toque na câmera ao lado para abrir o Mini Editor de Imagem
                </p>
              </div>
            </div>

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
                placeholder="Senha"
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
              </>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black transition-colors"
            >
              Cadastrar {userType === 'trainer' ? 'Treinador' : 'Aluno'}
            </button>
          </form>

          {/* Existing Trainers List */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 px-1">
              Treinadores Cadastrados ({trainers.length})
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
                      className="w-11 h-11 rounded-full bg-black border border-neutral-700 hover:border-orange-500 overflow-hidden flex items-center justify-center shrink-0 relative group"
                      title="Editar foto no Mini Editor"
                    >
                      {t.avatarUrl ? (
                        <img src={t.avatarUrl} alt={t.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-sm font-black text-orange-500">
                          {t.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Camera className="w-3.5 h-3.5 text-white" />
                      </span>
                    </button>
                    <div className="min-w-0">
                      <p className="text-xs font-black text-white truncate">{t.name}</p>
                      <p className="text-[10px] text-neutral-400 truncate">
                        {t.specialty} {t.cref ? `• ${t.cref}` : ''}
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

          {/* Existing Students List */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 px-1">
              Alunos Cadastrados ({students.length})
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
                        className="w-11 h-11 rounded-full bg-black border border-neutral-700 hover:border-orange-500 overflow-hidden flex items-center justify-center shrink-0 relative group"
                        title="Editar foto no Mini Editor"
                      >
                        {st.avatarUrl ? (
                          <img src={st.avatarUrl} alt={st.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-sm font-black text-orange-500">
                            {st.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Camera className="w-3.5 h-3.5 text-white" />
                        </span>
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-black text-white truncate">{st.name}</p>
                        <p className="text-[10px] text-neutral-400 truncate">
                          Login: <span className="font-mono text-orange-400">{st.username}</span> •{' '}
                          {st.goal}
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
                      className="min-w-0 flex-1 max-w-[175px] px-2 py-1 rounded-lg bg-black border border-neutral-800 text-[10px] text-neutral-300 truncate"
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
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= SECTION 2: VISUAL, LOGO, COLORS, FONT & LAYOUT ================= */}
      {section === 'visual' && (
        <div className="space-y-4">
          {/* App Name & Logo */}
          <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Identidade & Logo do Aplicativo
            </h2>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setEditorConfig({
                    title: 'Editor de Logo do Aplicativo',
                    initialUrl: theme.appLogoUrl,
                    shape: 'square',
                    onDone: (url) => {
                      onUpdateTheme({ appLogoUrl: url });
                      setEditorConfig(null);
                    },
                  })
                }
                className="w-16 h-16 rounded-2xl bg-black border-2 border-dashed border-orange-500/60 hover:border-orange-500 flex items-center justify-center overflow-hidden shrink-0"
              >
                {theme.appLogoUrl ? (
                  <img src={theme.appLogoUrl} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-6 h-6 text-orange-500" />
                )}
              </button>
              <div className="flex-1 space-y-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setEditorConfig({
                      title: 'Editor de Logo do Aplicativo',
                      initialUrl: theme.appLogoUrl,
                      shape: 'square',
                      onDone: (url) => {
                        onUpdateTheme({ appLogoUrl: url });
                        setEditorConfig(null);
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded-xl bg-orange-500 text-black text-xs font-black"
                >
                  {theme.appLogoUrl ? 'Editar Logo' : 'Subir Logo do App'}
                </button>
                {theme.appLogoUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdateTheme({ appLogoUrl: undefined })}
                    className="ml-2 text-[11px] text-neutral-400 hover:text-white"
                  >
                    Remover
                  </button>
                )}
                <p className="text-[10px] text-neutral-500">
                  Abre o Mini Editor para ajustar zoom, rotação e cor
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-neutral-400">Nome do Aplicativo</label>
                <input
                  type="text"
                  value={theme.appName}
                  onChange={(e) => onUpdateTheme({ appName: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-sm font-bold text-white focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-neutral-400">Nome da Academia</label>
                <input
                  type="text"
                  value={gymName}
                  onChange={(e) => onUpdateGymName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-sm font-bold text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Color Palette Studio (14 Presets + Interactive Variable Color Grid) */}
          <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                <Palette className="w-4 h-4" />
                Estúdio de Paleta (Ao Vivo + Nuvem)
              </h2>
              <button
                type="button"
                onClick={onResetTheme}
                className="text-[10px] font-bold text-neutral-400 hover:text-white flex items-center gap-1"
                title="Voltar para Preto & Laranja padrão"
              >
                <RotateCcw className="w-3 h-3" />
                Padrão
              </button>
            </div>

            {/* 60-30-10 Brand Proportion Visualizer & Contrast Meter */}
            {(() => {
              const metrics = evaluate603010Contrast(
                theme.backgroundColor,
                theme.surfaceColor,
                theme.accentColor
              );
              return (
                <div className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider text-white">
                      Regra 60-30-10 (Identidade Multimarca)
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                        metrics.grade === 'Ajustar'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      Contraste {metrics.impactRatio}:1 ({metrics.grade})
                    </span>
                  </div>

                  {/* Exact 60% / 30% / 10% visual bar */}
                  <div className="h-5 w-full rounded-xl overflow-hidden flex border border-white/15 shadow-inner">
                    <button
                      type="button"
                      onClick={() => setColorTarget('backgroundColor')}
                      style={{ width: '60%', backgroundColor: theme.backgroundColor }}
                      className="h-full flex items-center justify-center text-[9px] font-black text-white/80 hover:brightness-125 transition"
                      title="60% Cor Principal (Fundo)"
                    >
                      60% Principal
                    </button>
                    <button
                      type="button"
                      onClick={() => setColorTarget('surfaceColor')}
                      style={{ width: '30%', backgroundColor: theme.surfaceColor }}
                      className="h-full flex items-center justify-center text-[9px] font-black text-white/85 border-x border-white/10 hover:brightness-125 transition"
                      title="30% Cor Secundária (Cards e Estrutura)"
                    >
                      30% Sec.
                    </button>
                    <button
                      type="button"
                      onClick={() => setColorTarget('accentColor')}
                      style={{ width: '10%', backgroundColor: theme.accentColor }}
                      className="h-full flex items-center justify-center text-[9px] font-black text-black hover:brightness-110 transition"
                      title="10% Cor de Impacto (CTAs e Ação)"
                    >
                      10%
                    </button>
                  </div>

                  {/* 1-click Auto-Harmonize 60-30-10 from current 10% Impact color */}
                  <div className="space-y-1">
                    <p className="text-[10px] text-neutral-400">
                      Harmonizar 60% + 30% automaticamente a partir da cor de impacto (10%):
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'dark_pro' as const, label: 'Dark Pro' },
                        { id: 'editorial_deep' as const, label: 'Editorial Deep' },
                        { id: 'graphite_clean' as const, label: 'Grafite Neutro' },
                      ].map((mood) => (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() =>
                            onUpdateTheme(
                              generate603010FromImpact(theme.accentColor, mood.id)
                            )
                          }
                          className="py-1.5 px-2 rounded-xl bg-neutral-950 hover:bg-orange-500 hover:text-black border border-neutral-800 text-[10px] font-black text-neutral-200 transition-colors"
                        >
                          {mood.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 14 Curated Multi-Gym Presets */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                14 Identidades Prontas (60 / 30 / 10)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PALETTE_PRESETS.map((p) => {
                  const active =
                    theme.accentColor.toLowerCase() === p.accent.toLowerCase() &&
                    theme.backgroundColor.toLowerCase() === p.bg.toLowerCase();
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() =>
                        onUpdateTheme({
                          accentColor: p.accent,
                          backgroundColor: p.bg,
                          surfaceColor: p.surface,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[10px] font-bold transition-all ${
                        active
                          ? 'bg-white text-black border-white'
                          : 'bg-black text-neutral-300 border-neutral-800 hover:border-neutral-600'
                      }`}
                    >
                      <span className="w-7 h-3 rounded-full overflow-hidden flex border border-white/25 shrink-0">
                        <span style={{ width: '60%', backgroundColor: p.bg }} />
                        <span style={{ width: '30%', backgroundColor: p.surface }} />
                        <span style={{ width: '10%', backgroundColor: p.accent }} />
                      </span>
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Variable Color Picker Target Selector */}
            <div className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
                  Paleta Variável Livre (Qualquer Cor)
                </p>
                <span className="text-[10px] font-mono font-bold text-white">
                  {theme[colorTarget]}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['backgroundColor', '60% Principal'],
                    ['surfaceColor', '30% Secundária'],
                    ['accentColor', '10% Impacto'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setColorTarget(key)}
                    className={`py-1.5 px-2 rounded-xl border text-[10px] font-black flex items-center justify-center gap-1.5 ${
                      colorTarget === key
                        ? 'bg-orange-500 text-black border-orange-400'
                        : 'bg-neutral-950 text-neutral-300 border-neutral-800'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/40 shrink-0"
                      style={{ backgroundColor: theme[key] }}
                    />
                    {label}
                  </button>
                ))}
              </div>

              {/* 2D Clickable Color Grid (Saturation x Lightness for active Hue) */}
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const xPct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  const yPct = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
                  const sat = Math.round(xPct * 100);
                  const light = Math.round((1 - yPct) * 85 + 5);
                  applyHslColor(pickerHue, sat, light);
                }}
                className="relative w-full h-32 rounded-2xl border border-neutral-700 cursor-crosshair overflow-hidden select-none"
                style={{
                  background: `linear-gradient(to bottom, #ffffff, transparent 50%, #000000), linear-gradient(to right, #808080, hsl(${pickerHue}, 100%, 50%))`,
                }}
                title="Toque em qualquer ponto do grid para escolher a cor"
              >
                <span
                  className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md pointer-events-none"
                  style={{
                    left: `${pickerSat}%`,
                    top: `${Math.max(5, Math.min(95, 100 - ((pickerLight - 5) / 85) * 100))}%`,
                    backgroundColor: theme[colorTarget],
                  }}
                />
              </div>

              {/* Rainbow Hue Spectrum Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-neutral-400">
                  <span>Matiz (Espectro 0°–360°)</span>
                  <span className="font-mono text-white">{pickerHue}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={pickerHue}
                  onChange={(e) =>
                    applyHslColor(Number(e.target.value), pickerSat, pickerLight)
                  }
                  className="w-full h-3 rounded-full appearance-none cursor-pointer"
                  style={{
                    background:
                      'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
                  }}
                />
              </div>

              {/* 24 Quick Color Swatch Grid */}
              <div className="grid grid-cols-8 gap-1.5">
                {QUICK_COLOR_GRID.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onUpdateTheme({ [colorTarget]: hex })}
                    className={`h-6 rounded-lg border transition-transform active:scale-90 ${
                      theme[colorTarget].toLowerCase() === hex.toLowerCase()
                        ? 'border-white scale-105 ring-1 ring-white'
                        : 'border-white/15'
                    }`}
                    style={{ backgroundColor: hex }}
                    title={hex}
                    aria-label={`Cor ${hex}`}
                  />
                ))}
              </div>

              {/* Native Picker + Editable HEX Input */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="color"
                  value={theme[colorTarget]}
                  onChange={(e) => onUpdateTheme({ [colorTarget]: e.target.value.toUpperCase() })}
                  className="w-10 h-9 rounded-xl bg-transparent border border-neutral-700 cursor-pointer shrink-0"
                  title="Seletor nativo do sistema"
                />
                <input
                  type="text"
                  value={theme[colorTarget]}
                  onChange={(e) => {
                    const val = e.target.value.trim();
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                      onUpdateTheme({ [colorTarget]: val.toUpperCase() });
                    }
                  }}
                  placeholder="#FF6B00"
                  maxLength={7}
                  className="flex-1 px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-mono font-bold text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Font & Layout */}
          <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
              <Type className="w-4 h-4" />
              Fonte & Layout
            </h2>

            <div>
              <p className="text-[11px] font-bold text-neutral-400 mb-1.5">Família Tipográfica</p>
              <div className="grid grid-cols-2 gap-1.5">
                {FONTS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onUpdateTheme({ fontFamily: f })}
                    style={{ fontFamily: `'${f}', sans-serif` }}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
                      theme.fontFamily === f
                        ? 'bg-orange-500 text-black border-orange-500'
                        : 'bg-black text-white border-neutral-800'
                    }`}
                  >
                    <span>{f}</span>
                    {theme.fontFamily === f && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <p className="text-[11px] font-bold text-neutral-400 mb-1.5 flex items-center gap-1">
                  <Layout className="w-3 h-3" /> Espaçamento
                </p>
                <div className="grid grid-cols-3 gap-1">
                  {(['compact', 'normal', 'spacious'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onUpdateTheme({ layoutDensity: d })}
                      className={`py-1.5 rounded-lg text-[10px] font-black border ${
                        theme.layoutDensity === d
                          ? 'bg-orange-500 text-black border-orange-500'
                          : 'bg-black text-neutral-400 border-neutral-800'
                      }`}
                    >
                      {d === 'compact' ? 'Comp.' : d === 'normal' ? 'Padrão' : 'Amplo'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold text-neutral-400 mb-1.5">Bordas dos Cards</p>
                <div className="grid grid-cols-3 gap-1">
                  {(['sharp', 'rounded', 'pill'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onUpdateTheme({ cardRadius: r })}
                      className={`py-1.5 rounded-lg text-[10px] font-black border ${
                        theme.cardRadius === r
                          ? 'bg-orange-500 text-black border-orange-500'
                          : 'bg-black text-neutral-400 border-neutral-800'
                      }`}
                    >
                      {r === 'sharp' ? 'Reto' : r === 'rounded' ? 'Médio' : 'Curvo'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onResetTheme}
              className="w-full py-2.5 rounded-xl bg-black hover:bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-400 hover:text-white flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar Visual Padrão (Preto, Branco & Laranja)
            </button>
          </div>
        </div>
      )}

      {/* ================= SECTION 3: CUSTOM 3D ANATOMY FIGURES ================= */}
      {section === 'anatomy' && (
        <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-orange-400">
              Substituir Modelos de Figuras Anatômicas
            </h2>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Envie suas próprias figuras Masculina/Feminina (Frente e Costas) e ajuste tamanho, rotação e cor no Mini Editor.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(
              [
                {
                  slot: 'maleFront' as const,
                  label: 'Masculino — Frente',
                  defaultSrc: '/anatomy/male-front.png',
                },
                {
                  slot: 'maleBack' as const,
                  label: 'Masculino — Costas',
                  defaultSrc: '/anatomy/male-back.png',
                },
                {
                  slot: 'femaleFront' as const,
                  label: 'Feminino — Frente',
                  defaultSrc: '/anatomy/female-front.png',
                },
                {
                  slot: 'femaleBack' as const,
                  label: 'Feminino — Costas',
                  defaultSrc: '/anatomy/female-back.png',
                },
              ]
            ).map((item) => {
              const customSrc = theme.customAnatomy[item.slot];
              const previewSrc = customSrc || item.defaultSrc;
              return (
                <div
                  key={item.slot}
                  className="p-3 rounded-2xl bg-black border border-neutral-800 flex flex-col items-center gap-2"
                >
                  <span className="text-[10px] font-black text-white text-center">
                    {item.label}
                  </span>
                  <div className="w-24 h-40 rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden flex items-center justify-center">
                    <img
                      src={previewSrc}
                      alt={item.label}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex items-center gap-1 w-full">
                    <button
                      type="button"
                      onClick={() =>
                        setEditorConfig({
                          title: `Modelo: ${item.label}`,
                          initialUrl: previewSrc,
                          shape: 'portrait',
                          onDone: (url) => {
                            onUpdateCustomAnatomy(item.slot, url);
                            setEditorConfig(null);
                          },
                        })
                      }
                      className="flex-1 py-1.5 rounded-lg bg-orange-500 text-black text-[10px] font-black"
                    >
                      Editar / Subir
                    </button>
                    {customSrc && (
                      <button
                        type="button"
                        onClick={() => onUpdateCustomAnatomy(item.slot, undefined)}
                        className="p-1.5 rounded-lg bg-neutral-900 text-neutral-400 hover:text-white"
                        title="Restaurar original"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mini Image Editor Modal */}
      {/* ================= SECTION 4: SAAS MULTI-GYM (STAND-BY), PRICING & SALES PLAYBOOK ================= */}
      {section === 'saas' && (() => {
        const activeGyms = saasConfig.gyms.filter((g) => g.status === 'ativa');
        const currentMrr = activeGyms.reduce((acc, g) => acc + g.monthlyPriceBRL, 0);
        const totalCapacity = saasConfig.gyms.reduce((acc, g) => acc + g.maxStudents, 0);
        const infraCost = simInfra === 'vps' ? 50 : 145;
        const simRevenue = simGyms * simTicket;
        const simNetProfit = Math.max(0, simRevenue - infraCost);

        const salesScript = `Olá! Tudo bem? Desenvolvi um aplicativo completo para academias e boxes de CrossTraining com a SUA marca (logo e cores próprias), anatomia 3D + GIFs dos exercícios, ficha A/B/C com ciclo semanal automático, avaliação física Antes x Depois, agenda de aulas/WOD, anamnese PAR-Q e cobrança PIX recorrente sem taxa.\n\nEstamos liberando condições especiais de lançamento com 14 dias grátis para teste (planos a partir de R$ 89,90/mês). Posso te mandar o link para você testar no seu celular em 2 minutos?`;

        return (
          <div className="space-y-4">
            {/* Multi-Gym Mode Toggle (Stand-by vs Active) */}
            <div className="p-4 rounded-3xl bg-neutral-950 border border-orange-500/40 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                      saasConfig.multiGymEnabled
                        ? 'bg-orange-500 text-black'
                        : 'bg-neutral-900 text-neutral-300 border border-neutral-700'
                    }`}
                  >
                    {saasConfig.multiGymEnabled ? 'MULTI-ACADEMIA ATIVO' : 'MODO STAND-BY (ACADEMIA ÚNICA)'}
                  </span>
                  <h2 className="text-sm font-black text-white mt-1.5 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-orange-500" />
                    Estrutura Multi-Academia (SaaS)
                  </h2>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Coluna <span className="font-mono text-orange-400">gym_id</span> já criada no Supabase. Deixe em <strong>Stand-by</strong> enquanto opera 1 academia ou ative quando vender para várias redes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMultiGym(!saasConfig.multiGymEnabled)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-black shrink-0 transition-colors ${
                    saasConfig.multiGymEnabled
                      ? 'bg-neutral-900 text-white border border-neutral-700'
                      : 'bg-orange-500 text-black'
                  }`}
                >
                  {saasConfig.multiGymEnabled ? 'Colocar Stand-by' : 'Ativar Multi-Gym'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-2xl bg-black border border-neutral-900">
                  <p className="text-[9px] uppercase font-bold text-neutral-500">Academias</p>
                  <p className="text-sm font-black text-white mt-0.5">{saasConfig.gyms.length}</p>
                </div>
                <div className="p-2.5 rounded-2xl bg-black border border-neutral-900">
                  <p className="text-[9px] uppercase font-bold text-neutral-500">MRR Ativo</p>
                  <p className="text-sm font-black text-orange-400 mt-0.5">
                    {formatBRL(currentMrr)}
                  </p>
                </div>
                <div className="p-2.5 rounded-2xl bg-black border border-neutral-900">
                  <p className="text-[9px] uppercase font-bold text-neutral-500">Cap. Alunos</p>
                  <p className="text-sm font-black text-white mt-0.5">{totalCapacity}</p>
                </div>
              </div>

              {/* Register New Client Gym (Stand-by / Active) */}
              <form onSubmit={handleCreateGymTenant} className="space-y-2 pt-2 border-t border-neutral-900">
                <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
                  Pré-cadastrar Nova Academia Cliente
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={newGymName}
                    onChange={(e) => setNewGymName(e.target.value)}
                    placeholder="Nome da Academia / Box"
                    className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="text"
                    value={newGymCity}
                    onChange={(e) => setNewGymCity(e.target.value)}
                    placeholder="Cidade (opcional)"
                    className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newGymTier}
                    onChange={(e) => setNewGymTier(e.target.value as SaaSPlanTier)}
                    className="px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
                  >
                    {SAAS_TIERS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({formatBRL(t.priceBRL)})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    autoCapitalize="none"
                    value={newGymOwner}
                    onChange={(e) => setNewGymOwner(e.target.value)}
                    placeholder="Login do Gestor"
                    className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black"
                >
                  Adicionar Academia ({saasConfig.multiGymEnabled ? 'Trial' : 'Stand-by'})
                </button>
              </form>

              {/* Registered Gyms List */}
              <div className="space-y-2 pt-1">
                {saasConfig.gyms.map((g) => {
                  const tenantId = g.id === 'default' ? 'gym-default' : g.id;
                  const shareUrl = buildGymShareUrl(tenantId);
                  const latestCharge = g.charges?.[0];
                  return (
                    <div
                      key={g.id}
                      className="p-2.5 rounded-xl bg-black border border-neutral-800 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs font-black text-white truncate">{g.name}</p>
                            {latestCharge && (
                              <span
                                className={`px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase ${
                                  latestCharge.status === 'pago'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : latestCharge.status === 'atrasado'
                                    ? 'bg-red-500/20 text-red-300'
                                    : 'bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                {latestCharge.monthLabel}: {latestCharge.status}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-neutral-400 truncate">
                            {formatBRL(g.monthlyPriceBRL)}/mês • até {g.maxStudents} alunos •{' '}
                            {g.maxTrainers ?? 15} treinadores • venc. dia {g.billingDay ?? 10}
                          </p>
                          <p className="text-[10px] text-neutral-500 truncate">
                            Login gestor: <span className="font-mono text-orange-400">{g.ownerUsername}</span>
                            {g.ownerPhone ? ` • WhatsApp: ${g.ownerPhone}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <select
                            value={g.status}
                            onChange={(e) =>
                              onUpdateGymTenantStatus(g.id, e.target.value as GymTenant['status'])
                            }
                            className="px-2 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-[10px] font-bold text-white"
                          >
                            <option value="ativa">Ativa</option>
                            <option value="trial">Trial</option>
                            <option value="standby">Stand-by</option>
                            <option value="suspensa">Suspensa</option>
                          </select>
                          {g.id !== 'default' && (
                            <button
                              type="button"
                              onClick={() => onDeleteGymTenant(g.id)}
                              className="p-1 text-neutral-500 hover:text-red-400"
                              title="Remover academia"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Plan / Limits + Pix Billing actions */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveSaaSGymModal({ gymId: g.id, tab: 'config' })}
                          className="py-1.5 px-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-black text-white flex items-center justify-center gap-1.5"
                        >
                          <Sliders className="w-3 h-3 text-orange-400" />
                          Plano & Limites
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveSaaSGymModal({ gymId: g.id, tab: 'billing' })}
                          className="py-1.5 px-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-[10px] font-black text-emerald-300 flex items-center justify-center gap-1.5"
                        >
                          <QrCode className="w-3 h-3" />
                          Cobrar Academia
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 pt-1 border-t border-neutral-900">
                        <div className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-[10px] font-mono text-neutral-400 truncate">
                          {shareUrl}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyGymLink(g.id)}
                          className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-black text-white flex items-center gap-1 shrink-0"
                        >
                          {copiedGymId === g.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-orange-400" />
                              Copiar Link
                            </>
                          )}
                        </button>
                        <a
                          href={shareUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/40 text-[10px] font-black text-orange-400 flex items-center gap-1 shrink-0"
                          title="Abrir ambiente isolado desta academia"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Abrir
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Developer Pix Config (Recebimento SaaS) */}
            <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <QrCode className="w-4 h-4" />
                    Minha Chave Pix (Recebimento SaaS)
                  </h3>
                  <p className="text-[10px] text-neutral-400 mt-0.5">
                    Usada para gerar o QR Code Pix e cobranças no WhatsApp das academias clientes.
                  </p>
                </div>
                {devPixSaved && (
                  <span className="text-[10px] font-black text-emerald-400 flex items-center gap-1 shrink-0">
                    <Check className="w-3 h-3" /> Salvo
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={devPixConfig.pixKey}
                  onChange={(e) => {
                    onUpdateDevPixConfig({ pixKey: e.target.value });
                    setDevPixSaved(true);
                    setTimeout(() => setDevPixSaved(false), 1600);
                  }}
                  placeholder="Chave Pix (CPF, CNPJ, E-mail ou Aleatória)"
                  className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="text"
                  value={devPixConfig.merchantName}
                  onChange={(e) => {
                    onUpdateDevPixConfig({ merchantName: e.target.value });
                    setDevPixSaved(true);
                    setTimeout(() => setDevPixSaved(false), 1600);
                  }}
                  placeholder="Nome do Recebedor"
                  className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="text"
                  value={devPixConfig.merchantCity}
                  onChange={(e) => {
                    onUpdateDevPixConfig({ merchantCity: e.target.value });
                    setDevPixSaved(true);
                    setTimeout(() => setDevPixSaved(false), 1600);
                  }}
                  placeholder="Cidade"
                  className="px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Commercial Pricing Table */}
            <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  Tabela Comercial Recomendada (Mercado BR)
                </h3>
                <p className="text-[10px] text-neutral-400 mt-0.5">
                  Valores competitivos abaixo de Tecnofit (R$ 149–840) e MFIT (R$ 39,90) com margem líquida &gt; 88%.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {SAAS_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-1"
                  >
                    <p className="text-xs font-black text-white">{tier.name}</p>
                    <p className="text-base font-black text-orange-400">
                      {formatBRL(tier.priceBRL)}
                      <span className="text-[10px] text-neutral-500 font-bold">/mês</span>
                    </p>
                    <p className="text-[10px] text-neutral-300 font-bold">{tier.subtitle}</p>
                    <p className="text-[10px] text-neutral-500 leading-snug">{tier.pitch}</p>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-neutral-400 bg-black border border-neutral-900 rounded-xl p-2.5">
                <strong className="text-white">Taxa de Implantação sugerida:</strong> R$ 150 a R$ 290 (pagamento único) — ou <strong>grátis</strong> fechando o plano anual!
              </p>
            </div>

            {/* Net Profit Simulator */}
            <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-orange-400">
                Simulador de Lucro Mensal
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold text-neutral-400 block mb-1">
                    Qtd. Academias: <strong className="text-white">{simGyms}</strong>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={30}
                    value={simGyms}
                    onChange={(e) => setSimGyms(Number(e.target.value))}
                    className="w-full accent-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400 block mb-1">
                    Ticket Médio (R$)
                  </label>
                  <input
                    type="number"
                    step="10"
                    min="29"
                    value={simTicket}
                    onChange={(e) => setSimTicket(Number(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSimInfra('supabase_pro')}
                  className={`flex-1 py-1.5 rounded-xl text-[10px] font-black border ${
                    simInfra === 'supabase_pro'
                      ? 'bg-orange-500 text-black border-orange-400'
                      : 'bg-black text-neutral-400 border-neutral-800'
                  }`}
                >
                  Cloudflare + Supabase Pro (~R$ 145)
                </button>
                <button
                  type="button"
                  onClick={() => setSimInfra('vps')}
                  className={`flex-1 py-1.5 rounded-xl text-[10px] font-black border ${
                    simInfra === 'vps'
                      ? 'bg-orange-500 text-black border-orange-400'
                      : 'bg-black text-neutral-400 border-neutral-800'
                  }`}
                >
                  Cloudflare + VPS (~R$ 50)
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-xl bg-black border border-neutral-900">
                  <p className="text-[9px] uppercase text-neutral-500 font-bold">Bruto</p>
                  <p className="text-xs font-black text-white">{formatBRL(simRevenue)}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-black border border-neutral-900">
                  <p className="text-[9px] uppercase text-neutral-500 font-bold">Servidor</p>
                  <p className="text-xs font-black text-neutral-400">-{formatBRL(infraCost)}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/40">
                  <p className="text-[9px] uppercase text-orange-400 font-bold">Lucro Líq.</p>
                  <p className="text-xs font-black text-white">{formatBRL(simNetProfit)}</p>
                </div>
              </div>
            </div>

            {/* Sales Playbook & WhatsApp Pitch */}
            <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                <Megaphone className="w-4 h-4" />
                Dicas de Venda & Script de Abordagem
              </h3>
              <ul className="space-y-1.5 text-[11px] text-neutral-300 leading-relaxed">
                <li>
                  <strong className="text-white">1. Demonstração ao vivo em 60s:</strong> troque a cor e o nome no Dev Studio na frente do dono da academia — ver o app com a marca dele fecha a venda na hora.
                </li>
                <li>
                  <strong className="text-white">2. Oferta para as 5 primeiras academias:</strong> 14 dias grátis + isenção da taxa de implantação em troca de depoimento.
                </li>
                <li>
                  <strong className="text-white">3. Argumento PIX sem taxa:</strong> o sistema já gera QR Code PIX recorrente por ciclo (Semanal a Anual) sem cobrar % por boleto/PIX.
                </li>
              </ul>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(salesScript).catch(() => {});
                  setCopiedPitch(true);
                  setTimeout(() => setCopiedPitch(false), 2500);
                }}
                className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5"
              >
                {copiedPitch ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedPitch ? 'Script Copiado para WhatsApp!' : 'Copiar Script de Venda (WhatsApp)'}
              </button>
            </div>
          </div>
        );
      })()}

      {section === 'docs' && onUpdateDocumentTemplates && (
        <DocumentsStudioPanel
          templates={saasConfig.documentTemplates || DEFAULT_DOCUMENT_TEMPLATES}
          appLogoUrl={theme.appLogoUrl}
          companyProfile={
            companyProfile || {
              name: 'Gestor',
              gymName,
              goal: 'Hipertrofia',
              bodyWeightKg: 75,
              weeklyGoalDays: 5,
            }
          }
          gyms={saasConfig.gyms}
          students={students}
          onUpdateTemplates={onUpdateDocumentTemplates}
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

      {activeSaaSGymModal &&
        (() => {
          const gymObj = saasConfig.gyms.find((g) => g.id === activeSaaSGymModal.gymId);
          if (!gymObj) return null;
          const isCurrentGym = gymObj.id === 'default';
          return (
            <SaaSGymBillingModal
              gym={gymObj}
              initialTab={activeSaaSGymModal.tab}
              devPixConfig={devPixConfig}
              documentTemplates={saasConfig.documentTemplates || DEFAULT_DOCUMENT_TEMPLATES}
              appLogoUrl={theme.appLogoUrl}
              companyProfile={companyProfile}
              currentStudentsCount={isCurrentGym ? students.length : undefined}
              currentTrainersCount={isCurrentGym ? trainers.length : undefined}
              onClose={() => setActiveSaaSGymModal(null)}
              onUpdateGym={onUpdateGymTenant}
              onGenerateCharge={onGenerateGymSaaSCharge}
              onMarkChargeStatus={onMarkGymSaaSChargeStatus}
              onDeleteCharge={onDeleteGymSaaSCharge}
            />
          );
        })()}
    </div>
  );
};
