export type MuscleGroup =
  | 'Peito'
  | 'Costas'
  | 'Ombros'
  | 'Bíceps'
  | 'Tríceps'
  | 'Antebraço'
  | 'Abdômen'
  | 'Pernas'
  | 'Glúteos'
  | 'Panturrilhas'
  | 'Cardio';

export type EquipmentCategory =
  | 'Máquina'
  | 'Polia / Cabo'
  | 'Halteres'
  | 'Barra'
  | 'Peso Corporal'
  | 'Cardio';

export type AnimationType =
  | 'bench_press'
  | 'incline_press'
  | 'fly_machine'
  | 'cable_crossover'
  | 'pushup'
  | 'lat_pulldown'
  | 'seated_row'
  | 'barbell_row'
  | 'pullup'
  | 'shoulder_press'
  | 'lateral_raise'
  | 'front_raise'
  | 'bicep_curl'
  | 'hammer_curl'
  | 'preacher_curl'
  | 'tricep_pushdown'
  | 'tricep_overhead'
  | 'tricep_dip'
  | 'wrist_curl'
  | 'crunch'
  | 'plank'
  | 'leg_raise'
  | 'squat'
  | 'leg_press'
  | 'leg_extension'
  | 'leg_curl'
  | 'lunge'
  | 'hip_thrust'
  | 'glute_kickback'
  | 'abductor_machine'
  | 'calf_raise'
  | 'cardio_bike'
  | 'cardio_run';

export type InjuryArea =
  | 'joelho'
  | 'ombro'
  | 'lombar'
  | 'punho'
  | 'pescoco'
  | 'tornozelo';

export interface Exercise {
  id: string;
  name: string;
  englishName: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: string;
  equipmentCategory: EquipmentCategory;
  machineSetup: string;
  difficulty: 'Iniciante' | 'Intermediário' | 'Avançado';
  steps: string[];
  tips: string[];
  breathing: string;
  animationType: AnimationType;
  defaultSets: number;
  defaultReps: number;
  defaultRestSeconds: number;
  defaultWeightKg: number;
  isCustom?: boolean;
  /** Optional real gym machine photo or video attached by trainer */
  customMediaUrl?: string;
  customMediaType?: 'image' | 'video';
  /** Joint/injury areas where this exercise should be avoided or adapted */
  injuryCautions?: InjuryArea[];
  /** Optional YouTube search query override for free demo video lookup */
  youtubeQuery?: string;
  /** Optional direct YouTube video URL pasted by trainer/owner for embedded playback */
  youtubeUrl?: string;
}

export interface WorkoutExerciseTarget {
  exerciseId: string;
  sets: number;
  reps: number;
  restSeconds: number;
  targetWeightKg: number;
}

export interface WorkoutDay {
  id: string;
  label: string;
  title: string;
  focusMuscles: MuscleGroup[];
  estimatedMinutes: number;
  exercises: WorkoutExerciseTarget[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  subtitle: string;
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  goal: 'Hipertrofia' | 'Força' | 'Definição' | 'Condicionamento';
  daysPerWeek: number;
  description: string;
  accentColor: string;
  days: WorkoutDay[];
  isCustom?: boolean;
}

export interface LoggedSet {
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
  estimated1RM: number;
}

export interface LoggedExercise {
  exerciseId: string;
  sets: LoggedSet[];
  note?: string;
}

export type WorkoutFeeling = 'otimo' | 'normal' | 'cansado' | 'dor';

export interface WorkoutSession {
  id: string;
  studentId: string;
  dateISO: string;
  planName: string;
  dayTitle: string;
  durationSeconds: number;
  totalVolumeKg: number;
  exercises: LoggedExercise[];
  rpe?: number; // 1-10 Perceived Exertion (PSE)
  feeling?: WorkoutFeeling;
  feedbackNote?: string;
}

export interface WeightEntry {
  dateISO: string;
  weightKg: number;
}

export interface InjuryRecord {
  id: string;
  muscle: MuscleGroup;
  note: string;
  dateISO: string;
  active: boolean;
}

export type AnatomyGender = 'male' | 'female';

export interface TrainerAccount {
  id: string;
  name: string;
  username: string;
  password: string;
  mustChangePassword?: boolean;
  specialty: string;
  cref?: string;
  cpf?: string;
  birthDate?: string;
  address?: string;
  avatarUrl?: string;
}

export interface AuthSession {
  role: AppRole;
  userId: string;
  displayName: string;
}

export interface CustomAnatomyModels {
  maleFront?: string;
  maleBack?: string;
  femaleFront?: string;
  femaleBack?: string;
}

export type LoginMaskType =
  | 'none'
  | 'lowercase'
  | 'uppercase'
  | 'cpf'
  | 'phone'
  | 'numbers'
  | 'email'
  | 'custom';

export interface LoginFieldConfig {
  id: string;
  role: 'username' | 'password' | 'custom';
  visible: boolean;
  label: string;
  placeholder: string;
  required: boolean;
  showIcon: boolean;
  mask: LoginMaskType;
  customMaskPattern?: string;
  maxLength?: number;
}

export interface LoginScreenConfig {
  variant: 'centered' | 'split' | 'fullscreen' | 'glass';
  alignment: 'center' | 'left';
  cardMaxWidth: 'sm' | 'md' | 'lg';
  cardRadius: 'none' | 'md' | 'xl' | '3xl';
  cardOpacity: number; // 40..100
  inputStyle: 'filled' | 'outlined' | 'underline';
  showInstallButton: boolean;
  showCloudBadge: boolean;
  bgType: 'theme' | 'solid' | 'gradient' | 'image';
  bgColor1: string;
  bgColor2: string;
  bgImageUrl?: string;
  bgOverlayOpacity: number; // 0..90
  bgBlurPx: number; // 0..20
  showLogo: boolean;
  logoSize: 'sm' | 'md' | 'lg';
  logoShape: 'rounded' | 'circle' | 'square';
  showAppName: boolean;
  showGymName: boolean;
  showCardTitle: boolean;
  cardTitle: string;
  showCardSubtitle: boolean;
  cardSubtitle: string;
  showFooterText: boolean;
  footerText: string;
  whatsappSupportPhone?: string;
  submitText: string;
  submitShowArrow: boolean;
  submitBgColor?: string;
  submitTextColor?: string;
  submitRadius: 'md' | 'xl' | '2xl' | 'full';
  fields: LoginFieldConfig[];
}

export interface AppThemeConfig {
  appName: string;
  appLogoUrl?: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  fontFamily: 'Inter' | 'Montserrat' | 'Space Grotesk' | 'Oswald' | 'Roboto';
  layoutDensity: 'compact' | 'normal' | 'spacious';
  cardRadius: 'sharp' | 'rounded' | 'pill';
  customAnatomy: CustomAnatomyModels;
  loginConfig?: LoginScreenConfig;
}

export type BillingCycle =
  | 'semanal'
  | 'mensal'
  | 'bimestral'
  | 'trimestral'
  | 'semestral'
  | 'anual';

export type BillingStatus = 'pago' | 'pendente' | 'atrasado' | 'cancelado';

export type MembershipStatus = 'ativa' | 'pendente' | 'atrasada' | 'trancada' | 'cancelada';

export type PaymentMethod = 'PIX' | 'Cartão de Crédito' | 'Débito' | 'Dinheiro' | 'Boleto';

export interface MembershipPlan {
  id: BillingCycle;
  name: string;
  billingCycle: BillingCycle;
  intervalDays?: number;
  intervalMonths?: number;
  recurrenceLabel: string;
  priceBRL: number;
  description: string;
  active: boolean;
}

export interface BillingCharge {
  id: string;
  studentId: string;
  planId: BillingCycle;
  planName: string;
  amountBRL: number;
  cycleLabel: string;
  periodStartISO: string;
  periodEndISO: string;
  dueDateISO: string;
  status: BillingStatus;
  paidAtISO?: string;
  paymentMethod?: PaymentMethod;
}

export interface StudentMembership {
  enrollmentCode: string;
  planId: BillingCycle;
  priceBRL: number;
  startDateISO: string;
  nextBillingDateISO: string;
  status: MembershipStatus;
  autoRenew: boolean;
  paymentMethod: PaymentMethod;
  charges: BillingCharge[];
}

export interface PixConfig {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
}

export interface BodyMeasurements {
  chestCm?: number;
  waistCm?: number;
  abdomenCm?: number;
  hipCm?: number;
  leftArmCm?: number;
  rightArmCm?: number;
  leftThighCm?: number;
  rightThighCm?: number;
  calfCm?: number;
}

export interface BodyAssessment {
  id: string;
  dateISO: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
  bodyFatPct?: number;
  measurements: BodyMeasurements;
  notes?: string;
  frontPhotoUrl?: string;
  sidePhotoUrl?: string;
  backPhotoUrl?: string;
}

export interface StudentWorkoutSplit {
  id: string;
  label: string; // e.g., 'A', 'B', 'C', 'D', 'E'
  title: string; // e.g., 'Peito & Tríceps'
  exercises: WorkoutExerciseTarget[];
}

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

/** Maps each weekday (Mon-Sun) to a StudentWorkoutSplit.id or 'rest'. Repeats every week automatically. */
export type WeeklySchedule = Partial<Record<WeekdayKey, string | 'rest'>>;

export interface CheckInRecord {
  id: string;
  dateISO: string;
  method: 'app' | 'qr';
}

export interface AnamnesisRecord {
  hasHeartCondition: boolean;
  hasChestPain: boolean;
  hasHypertension: boolean;
  hasJointIssue: boolean;
  takesMedication: boolean;
  hasRecentSurgery: boolean;
  medicalClearance: boolean;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  observations?: string;
  acceptedTerms: boolean;
  updatedAtISO: string;
}

export type ClassModality =
  | 'CrossTraining'
  | 'WOD'
  | 'Funcional'
  | 'HIIT'
  | 'Spinning'
  | 'Mobilidade';

export interface GymClassSession {
  id: string;
  title: string;
  modality: ClassModality;
  dayLabel: string; // e.g., 'Seg / Qua / Sex', 'Hoje', 'Ter / Qui'
  time: string; // e.g., '07:00', '18:30'
  trainerName: string;
  capacity: number;
  enrolledStudentIds: string[];
  wodDescription?: string;
}

export type SaaSPlanTier = 'personal' | 'estudio' | 'academia_pro' | 'white_label';

export interface SaaSBillingCharge {
  id: string;
  monthLabel: string; // e.g., 'Dezembro/2026'
  amountBRL: number;
  dueDateISO: string;
  status: 'pendente' | 'pago' | 'atrasado';
  paidAtISO?: string;
  createdAtISO: string;
}

export interface GymTenant {
  id: string;
  name: string;
  city?: string;
  ownerUsername: string;
  ownerPhone?: string;
  planTier: SaaSPlanTier;
  monthlyPriceBRL: number;
  maxStudents: number;
  maxTrainers?: number;
  billingDay?: number;
  status: 'ativa' | 'trial' | 'standby' | 'suspensa';
  charges?: SaaSBillingCharge[];
  createdAtISO: string;
}

export interface GymQuotaInfo {
  gymId: string;
  gymName: string;
  status: GymTenant['status'];
  maxStudents: number;
  currentStudents: number;
  studentLimitReached: boolean;
  maxTrainers: number;
  currentTrainers: number;
  trainerLimitReached: boolean;
}

export interface OwnerAccount {
  id: string;
  name: string;
  username: string;
  password: string;
  mustChangePassword?: boolean;
  cpf?: string;
  phone?: string;
  email?: string;
  gymId: string;
  gymName: string;
  /** Hybrid mode: Owner also acts as a Trainer with the exact same login */
  alsoTrainer?: boolean;
  linkedTrainerId?: string;
  specialty?: string;
  cref?: string;
  createdAtISO: string;
}

export interface AuditLogEntry {
  id: string;
  action: 'delete_student' | 'delete_trainer' | 'delete_owner' | 'reset_password';
  actionLabel: string;
  actorRole: AppRole;
  actorName: string;
  actorId: string;
  targetRole: 'student' | 'trainer' | 'owner';
  targetName: string;
  targetUsername?: string;
  reason?: string;
  createdAtISO: string;
}

export type DocumentLayoutPreset = 'classic' | 'modern_dark' | 'minimal' | 'thermal_80mm';

export interface ReceiptLayoutConfig {
  preset: DocumentLayoutPreset;
  accentColor: string;
  orderTitle: string;
  receiptTitle: string;
  showLogo: boolean;
  showCnpjAddress: boolean;
  showPixCode: boolean;
  showSignatureLine: boolean;
  footerNote: string;
}

export interface DocumentTemplatesConfig {
  receiptLayout: ReceiptLayoutConfig;
  devCompanyName: string;
  devDocument: string; // CPF ou CNPJ do Desenvolvedor/Licenciante
  devAddress: string;
  devCity: string;
  devEmail: string;
  saasContractTitle: string;
  saasContractBody: string;
  studentContractTitle: string;
  studentContractBody: string;
}

export interface SaaSConfig {
  multiGymEnabled: boolean; // false = Stand-by (single gym mode)
  activeGymId: string;
  gyms: GymTenant[];
  devPixConfig?: PixConfig;
  documentTemplates?: DocumentTemplatesConfig;
  owners?: OwnerAccount[];
  auditLogs?: AuditLogEntry[];
  devCredentials?: {
    username: string;
    password: string;
  };
}

export interface StudentVideoPermissions {
  /** Shows the free YouTube demo search button to this student (default: false) */
  allowYoutubeSearch?: boolean;
  /** Shows the embedded YouTube player (trainer/owner curated URLs) to this student (default: false) */
  allowYoutubeEmbed?: boolean;
}

export interface Student {
  id: string;
  name: string;
  username: string;
  password: string;
  mustChangePassword?: boolean;
  trainerId: string;
  gender: AnatomyGender;
  cpf?: string;
  birthDate?: string;
  address?: string;
  avatarUrl?: string;
  goal: 'Hipertrofia' | 'Força' | 'Emagrecimento' | 'Condicionamento' | 'Definição';
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  notes: string;
  bodyWeightKg: number;
  weightHistory: WeightEntry[];
  injuries: InjuryRecord[];
  enabledExercises: WorkoutExerciseTarget[];
  customWorkoutTitle: string;
  workoutSplits?: StudentWorkoutSplit[];
  activeSplitId?: string;
  weeklySchedule?: WeeklySchedule;
  assessments?: BodyAssessment[];
  checkIns?: CheckInRecord[];
  anamnesis?: AnamnesisRecord;
  /** Per-student visibility toggles controlled in the Owner/Gestor panel */
  videoPermissions?: StudentVideoPermissions;
  workoutUpdatedAtISO?: string;
  membership?: StudentMembership;
}

export interface UserProfile {
  name: string;
  gymName: string;
  companyLegalName?: string;
  cnpj?: string;
  stateRegistration?: string;
  gymPhone?: string;
  gymEmail?: string;
  gymZipCode?: string;
  gymAddress?: string;
  gymInstagram?: string;
  goal: 'Hipertrofia' | 'Força' | 'Emagrecimento' | 'Condicionamento';
  bodyWeightKg: number;
  weeklyGoalDays: number;
}

export type AppRole = 'owner' | 'trainer' | 'student' | 'developer';
export type AppTab = 'dev' | 'owner' | 'trainer' | 'exercises' | 'workouts' | 'progress' | 'profile';
