import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Dumbbell,
  ClipboardList,
  BarChart3,
  User,
  Users,
  CheckCircle2,
  X,
  Cloud,
  Code2,
  Building2,
  LogOut,
  Eye,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { AppTab, Exercise, Student, WorkoutDay, WorkoutSession } from './types';
import { useAppStore } from './store/useAppStore';
import { LoginScreen } from './components/LoginScreen';
import { ChangePasswordScreen } from './components/ChangePasswordScreen';
import { InstallPwaButton } from './components/InstallPwaButton';
import { ConfirmDeleteUserModal } from './components/ConfirmDeleteUserModal';

// Code-split heavy role tabs & modals so mobile users only download what their role uses
const DeveloperTab = lazy(() =>
  import('./components/DeveloperTab').then((m) => ({ default: m.DeveloperTab }))
);
const OwnerTab = lazy(() =>
  import('./components/OwnerTab').then((m) => ({ default: m.OwnerTab }))
);
const TrainerTab = lazy(() =>
  import('./components/TrainerTab').then((m) => ({ default: m.TrainerTab }))
);
const ExercisesTab = lazy(() =>
  import('./components/ExercisesTab').then((m) => ({ default: m.ExercisesTab }))
);
const WorkoutsTab = lazy(() =>
  import('./components/WorkoutsTab').then((m) => ({ default: m.WorkoutsTab }))
);
const ProgressTab = lazy(() =>
  import('./components/ProgressTab').then((m) => ({ default: m.ProgressTab }))
);
const ProfileTab = lazy(() =>
  import('./components/ProfileTab').then((m) => ({ default: m.ProfileTab }))
);
const ExerciseDetailModal = lazy(() =>
  import('./components/ExerciseDetailModal').then((m) => ({ default: m.ExerciseDetailModal }))
);
const ActiveWorkout = lazy(() =>
  import('./components/ActiveWorkout').then((m) => ({ default: m.ActiveWorkout }))
);
const CreateExerciseModal = lazy(() =>
  import('./components/CreateExerciseModal').then((m) => ({ default: m.CreateExerciseModal }))
);
const ShareStudentModal = lazy(() =>
  import('./components/ShareStudentModal').then((m) => ({ default: m.ShareStudentModal }))
);

const TabLoadingFallback: React.FC = () => (
  <div className="py-16 flex flex-col items-center justify-center gap-2 text-neutral-400">
    <div className="w-7 h-7 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
    <span className="text-xs font-bold">Carregando módulo...</span>
  </div>
);

export default function App() {
  const store = useAppStore();
  const [activeTab, setActiveTab] = useState<AppTab>('workouts');
  const [previewAsStudent, setPreviewAsStudent] = useState(false);
  const [openExercisesInGroupMode, setOpenExercisesInGroupMode] = useState(false);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [showCreateExercise, setShowCreateExercise] = useState(false);
  const [sharingStudent, setSharingStudent] = useState<Student | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    kind: 'student' | 'trainer' | 'owner';
    id: string;
    name: string;
    username?: string;
  } | null>(null);
  const [runningWorkout, setRunningWorkout] = useState<{
    studentId: string;
    studentName: string;
    planName: string;
    day: WorkoutDay;
  } | null>(null);

  // Set default landing tab whenever authSession changes
  useEffect(() => {
    setPreviewAsStudent(false);
    if (!store.authSession) return;
    if (store.authSession.role === 'developer') setActiveTab('dev');
    else if (store.authSession.role === 'owner') setActiveTab('owner');
    else if (store.authSession.role === 'trainer') setActiveTab('trainer');
    else setActiveTab('workouts');
  }, [store.authSession?.role, store.authSession?.userId]);

  const selectedExercise = useMemo(
    () => store.exercises.find((e) => e.id === selectedExerciseId) || null,
    [store.exercises, selectedExerciseId]
  );

  const enabledExerciseIds = useMemo(
    () => new Set((store.activeStudent?.enabledExercises || []).map((e) => e.exerciseId)),
    [store.activeStudent]
  );

  const layoutClass =
    store.theme.layoutDensity === 'compact'
      ? 'layout-compact'
      : store.theme.layoutDensity === 'spacious'
      ? 'layout-spacious'
      : '';

  const radiusClass =
    store.theme.cardRadius === 'sharp'
      ? 'radius-sharp'
      : store.theme.cardRadius === 'pill'
      ? 'radius-pill'
      : '';

  // AUTH GATE: Require Login with Username + Password
  if (!store.authSession || !store.role) {
    return (
      <div className={`${layoutClass} ${radiusClass}`}>
        <LoginScreen
          theme={store.theme}
          gymName={store.profile.gymName}
          cloudStatus={store.cloudStatus}
          onLogin={store.login}
        />
      </div>
    );
  }

  // FIRST-LOGIN / RESET PASSWORD GATE: Require user to set their personal password!
  if (store.mustChangeCurrentPassword) {
    return (
      <div className={`${layoutClass} ${radiusClass}`}>
        <ChangePasswordScreen
          theme={store.theme}
          displayName={store.authSession.displayName}
          onSaveNewPassword={store.completeFirstLoginPasswordChange}
          onLogout={store.logout}
        />
      </div>
    );
  }

  const canPreviewStudent = store.role === 'developer' || store.role === 'owner';
  const isPreviewingStudent = previewAsStudent && canPreviewStudent;
  const effectiveRole = isPreviewingStudent ? 'student' : store.role;

  const isDevMode = effectiveRole === 'developer';
  const isOwnerMode = effectiveRole === 'owner' || isDevMode;
  const isTrainerMode = effectiveRole === 'trainer' || isOwnerMode;
  const isStudentMode = effectiveRole === 'student';

  const handleEnterStudentPreview = (studentId?: string) => {
    if (!canPreviewStudent) return;
    if (studentId) store.setActiveStudentId(studentId);
    setPreviewAsStudent(true);
    setActiveTab('workouts');
  };

  const handleExitStudentPreview = () => {
    setPreviewAsStudent(false);
    setActiveTab(store.role === 'developer' ? 'dev' : 'owner');
  };

  const handleOpenExercise = (ex: Exercise) => {
    store.markExerciseRecent(ex.id);
    setSelectedExerciseId(ex.id);
  };

  const handleQuickTrainExercise = (ex: Exercise) => {
    setSelectedExerciseId(null);
    setRunningWorkout({
      studentId: store.activeStudent.id,
      studentName: store.activeStudent.name,
      planName: 'Treino Rápido',
      day: {
        id: `quick-${Date.now()}`,
        label: 'Avulso',
        title: ex.name,
        focusMuscles: [ex.primaryMuscle],
        estimatedMinutes: 15,
        exercises: [
          {
            exerciseId: ex.id,
            sets: ex.defaultSets,
            reps: ex.defaultReps,
            restSeconds: ex.defaultRestSeconds,
            targetWeightKg: ex.defaultWeightKg,
          },
        ],
      },
    });
  };

  const handleFinishWorkout = (session: WorkoutSession) => {
    store.logWorkoutSession(session);
    setRunningWorkout(null);
    setActiveTab('progress');
  };

  const recovery = store.getMuscleRecovery();

  const requestDeleteStudent = (studentId: string) => {
    const target = store.students.find((s) => s.id === studentId);
    if (!target) return;
    setPendingDelete({
      kind: 'student',
      id: target.id,
      name: target.name,
      username: target.username,
    });
  };

  const requestDeleteTrainer = (trainerId: string) => {
    const target = store.trainers.find((t) => t.id === trainerId);
    if (!target) return;
    setPendingDelete({
      kind: 'trainer',
      id: target.id,
      name: target.name,
      username: target.username,
    });
  };

  const requestDeleteOwner = (ownerId: string) => {
    const target = store.owners.find((o) => o.id === ownerId);
    if (!target) return;
    setPendingDelete({
      kind: 'owner',
      id: target.id,
      name: target.name,
      username: target.username,
    });
  };

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = isDevMode
    ? [
        { id: 'dev', label: 'Dev', icon: Code2 },
        { id: 'owner', label: 'Gestão', icon: Building2 },
        { id: 'trainer', label: 'Treinos', icon: Users },
        { id: 'exercises', label: 'Exercícios', icon: Dumbbell },
        { id: 'profile', label: 'Perfil', icon: User },
      ]
    : effectiveRole === 'owner'
    ? [
        { id: 'owner', label: 'Gestão', icon: Building2 },
        { id: 'trainer', label: 'Treinos', icon: Users },
        { id: 'exercises', label: 'Exercícios', icon: Dumbbell },
        { id: 'progress', label: 'Evolução', icon: BarChart3 },
        { id: 'profile', label: 'Perfil', icon: User },
      ]
    : effectiveRole === 'trainer'
    ? [
        { id: 'trainer', label: 'Alunos', icon: Users },
        { id: 'workouts', label: 'Ficha Ativa', icon: ClipboardList },
        { id: 'exercises', label: 'Exercícios', icon: Dumbbell },
        { id: 'progress', label: 'Evolução', icon: BarChart3 },
        { id: 'profile', label: 'Perfil', icon: User },
      ]
    : [
        { id: 'workouts', label: 'Meu Treino', icon: ClipboardList },
        { id: 'exercises', label: 'Exercícios', icon: Dumbbell },
        { id: 'progress', label: 'Evolução', icon: BarChart3 },
        { id: 'profile', label: 'Meu Perfil', icon: User },
      ];

  const roleLabel = isPreviewingStudent
    ? 'Prévia Aluno'
    : store.role === 'developer'
    ? 'Dev'
    : store.role === 'owner'
    ? 'Gestor'
    : store.role === 'trainer'
    ? 'Treinador'
    : 'Aluno';

  return (
    <div
      className={`min-h-[100dvh] w-full overflow-x-clip bg-app-root text-white flex justify-center ${layoutClass} ${radiusClass}`}
    >
      <div className="w-full max-w-md md:max-w-2xl lg:max-w-3xl min-h-[100dvh] bg-app-root sm:border-x border-neutral-900 flex flex-col relative shadow-2xl">
        {/* Top App Brand Header (Safe-Area aware for iPhone Dynamic Island / Notch) */}
        <header className="sticky top-0 z-30 px-3 sm:px-4 pb-3 pt-safe bg-app-root/95 backdrop-blur-lg border-b border-neutral-900 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg overflow-hidden shrink-0">
                {store.theme.appLogoUrl ? (
                  <img
                    src={store.theme.appLogoUrl}
                    alt={store.theme.appName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Dumbbell className="w-4 h-4 text-black stroke-[2.5]" />
                )}
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black tracking-tight text-white block leading-none truncate">
                  {store.theme.appName}
                </span>
                <span className="text-[10px] text-neutral-400 font-medium flex items-center gap-1.5 mt-0.5">
                  <span className="truncate">{store.profile.gymName}</span>
                  {store.cloudStatus === 'synced' && (
                    <span className="inline-flex items-center gap-0.5 text-orange-400 font-bold shrink-0">
                      • <Cloud className="w-2.5 h-2.5" /> Nuvem
                    </span>
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <InstallPwaButton appName={store.theme.appName} />
              <span className="px-2 py-1 rounded-xl text-[10px] font-black uppercase bg-orange-500/15 text-orange-400 border border-orange-500/40">
                {roleLabel}
              </span>
              <button
                type="button"
                onClick={store.logout}
                className="p-2 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white hover:border-orange-500 transition-colors"
                title="Sair da conta"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* New App Version Stand-by Banner — Appears when a new software version is deployed */}
          {store.pendingUpdate.hasNewAppVersion && (
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-black text-emerald-300 flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  Nova versão do aplicativo pronta!
                </p>
                <p className="text-[10px] text-neutral-300 truncate">
                  Em stand-by — seus dados já estão salvos na nuvem. Clique para atualizar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (runningWorkout) {
                    alert(
                      'Finalize seu treino em andamento antes de atualizar o aplicativo para não perder suas séries.'
                    );
                    return;
                  }
                  store.applyPendingUpdates();
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-black shrink-0 flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Atualizar App
              </button>
            </div>
          )}

          {/* Student Preview Banner — Shown when Dev/Owner previews exact Student UI */}
          {isPreviewingStudent && store.activeStudent && (
            <div className="p-2 rounded-xl bg-orange-500 text-black flex items-center justify-between gap-2 shadow-lg">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[10px] font-black uppercase shrink-0">Aluno:</span>
                <select
                  value={store.activeStudent.id}
                  onChange={(e) => store.setActiveStudentId(e.target.value)}
                  className="bg-black/15 text-black font-black text-[11px] rounded-lg px-2 py-0.5 truncate max-w-[145px] focus:outline-none"
                >
                  {store.students.map((st) => (
                    <option key={st.id} value={st.id} className="text-black bg-white">
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleExitStudentPreview}
                className="px-2.5 py-1 rounded-lg bg-black text-white text-[10px] font-black flex items-center gap-1 shrink-0 hover:bg-neutral-900"
              >
                <ArrowLeft className="w-3 h-3" />
                Voltar ({store.role === 'developer' ? 'Dev' : 'Gestão'})
              </button>
            </div>
          )}

          {/* Active Student Strip — Shown to Staff (Owner/Trainer/Dev) to see who they are coaching */}
          {!isStudentMode && store.activeStudent && (
            <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {store.activeStudent.avatarUrl ? (
                  <img
                    src={store.activeStudent.avatarUrl}
                    alt={store.activeStudent.name}
                    className="w-5 h-5 rounded-full object-cover border border-orange-500 shrink-0"
                  />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                )}
                <span className="text-[11px] text-neutral-400 shrink-0">Aluno ativo:</span>
                <span className="text-xs font-black text-white truncate">
                  {store.activeStudent.name}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {canPreviewStudent && (
                  <button
                    type="button"
                    onClick={() => handleEnterStudentPreview(store.activeStudent.id)}
                    className="px-2 py-0.5 rounded-lg bg-orange-500/15 border border-orange-500/40 text-orange-400 hover:bg-orange-500 hover:text-black text-[10px] font-black flex items-center gap-1 transition-colors"
                    title="Visualizar exatamente a tela deste aluno"
                  >
                    <Eye className="w-3 h-3" />
                    Ver tela
                  </button>
                )}
                {activeTab !== 'trainer' && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('trainer')}
                    className="text-[11px] font-bold text-neutral-400 hover:text-white shrink-0"
                  >
                    Trocar
                  </button>
                )}
              </div>
            </div>
          )}

          {/* QR Code / Shared Link Import Notification Banner */}
          {store.importBanner && (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-orange-500 text-black text-xs font-black">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {store.importBanner}
              </span>
              <button type="button" onClick={store.dismissImportBanner} className="p-0.5">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </header>

        {/* Main Active Tab Content */}
        <main className="flex-1 px-3 sm:px-4 md:px-6 pt-4 pb-24 pb-safe min-w-0">
          <Suspense fallback={<TabLoadingFallback />}>
          {activeTab === 'dev' && isDevMode && (
            <DeveloperTab
              trainers={store.trainers}
              activeTrainer={store.activeTrainer}
              students={store.students}
              activeStudent={store.activeStudent}
              gymName={store.profile.gymName}
              devUsername={store.devUsername}
              devPassword={store.devPassword}
              ownerUsername={store.ownerUsername}
              ownerPassword={store.ownerPassword}
              theme={store.theme}
              onUpdateDevCredentials={store.updateDevCredentials}
              onUpdateOwnerCredentials={store.updateOwnerCredentials}
              owners={store.owners}
              onAddOwner={store.addOwner}
              onUpdateOwner={store.updateOwner}
              onResetOwnerPassword={store.resetOwnerPassword}
              onDeleteOwner={requestDeleteOwner}
              onSelectTrainer={store.setActiveTrainerId}
              onAddTrainer={store.addTrainer}
              onUpdateTrainer={store.updateTrainer}
              onDeleteTrainer={requestDeleteTrainer}
              onSelectStudent={store.setActiveStudentId}
              onAddStudent={store.addStudent}
              onAssignStudentTrainer={store.assignStudentTrainer}
              onUpdateStudent={store.updateStudent}
              onUpdateStudentAvatar={store.updateStudentAvatar}
              onDeleteStudent={requestDeleteStudent}
              auditLogs={store.auditLogs}
              onResetStudentPassword={store.resetStudentPassword}
              onResetTrainerPassword={store.resetTrainerPassword}
              onUpdateGymName={(gymName) => store.updateProfile({ gymName })}
              onUpdateTheme={store.updateTheme}
              onUpdateCustomAnatomy={store.updateCustomAnatomy}
              onResetTheme={store.resetTheme}
              onPreviewStudent={handleEnterStudentPreview}
              saasConfig={store.saasConfig}
              onToggleMultiGym={store.toggleMultiGymMode}
              onAddGymTenant={store.addGymTenant}
              onUpdateGymTenant={store.updateGymTenant}
              onUpdateGymTenantStatus={store.updateGymTenantStatus}
              onDeleteGymTenant={store.deleteGymTenant}
              onUpdateDevPixConfig={store.updateDevPixConfig}
              onGenerateGymSaaSCharge={store.generateGymSaaSCharge}
              onMarkGymSaaSChargeStatus={store.markGymSaaSChargeStatus}
              onDeleteGymSaaSCharge={store.deleteGymSaaSCharge}
              companyProfile={store.profile}
              onUpdateDocumentTemplates={store.updateDocumentTemplates}
            />
          )}

          {activeTab === 'owner' && isOwnerMode && (
            <OwnerTab
              ownerName={store.profile.name}
              gymName={store.profile.gymName}
              appLogoUrl={store.theme.appLogoUrl}
              trainers={store.trainers}
              activeTrainer={store.activeTrainer}
              students={store.students}
              activeStudent={store.activeStudent}
              totalSessions={store.sessions.length}
              membershipPlans={store.membershipPlans}
              pixConfig={store.pixConfig}
              gymClasses={store.gymClasses}
              onAddGymClass={store.addGymClass}
              onDeleteGymClass={store.deleteGymClass}
              onSaveAnamnesis={store.saveStudentAnamnesis}
              onUpdatePixConfig={store.updatePixConfig}
              onUpdateOwnerName={(name) => store.updateProfile({ name })}
              onUpdateGymName={(gymName) => store.updateProfile({ gymName })}
              companyProfile={store.profile}
              onUpdateCompanyProfile={store.updateProfile}
              onUpdateLogo={(appLogoUrl) => store.updateTheme({ appLogoUrl })}
              onSelectTrainer={store.setActiveTrainerId}
              onAddTrainer={store.addTrainer}
              onUpdateTrainer={store.updateTrainer}
              onDeleteTrainer={requestDeleteTrainer}
              onSelectStudent={store.setActiveStudentId}
              onAddStudent={store.addStudent}
              onUpdateStudent={store.updateStudent}
              onAssignStudentTrainer={store.assignStudentTrainer}
              onUpdateStudentAvatar={store.updateStudentAvatar}
              onDeleteStudent={requestDeleteStudent}
              auditLogs={store.auditLogs}
              onResetStudentPassword={store.resetStudentPassword}
              onResetTrainerPassword={store.resetTrainerPassword}
              onUpdateMembershipPlan={store.updateMembershipPlan}
              onEnrollOrChangeStudentPlan={store.enrollOrChangeStudentPlan}
              onMarkChargePaid={store.markChargePaid}
              onGenerateNextStudentCharge={store.generateNextStudentCharge}
              onUpdateStudentMembershipSettings={store.updateStudentMembershipSettings}
              onPreviewStudent={handleEnterStudentPreview}
              gymQuota={store.activeGymQuota}
              documentTemplates={store.saasConfig.documentTemplates}
            />
          )}

          {activeTab === 'trainer' && isTrainerMode && (
            <TrainerTab
              students={store.visibleStudents}
              activeStudent={store.visibleStudents.length ? store.activeStudent : null}
              currentTrainerId={
                effectiveRole === 'owner' &&
                store.currentOwner?.alsoTrainer &&
                store.currentOwner.linkedTrainerId
                  ? store.currentOwner.linkedTrainerId
                  : store.activeTrainer.id
              }
              hybridTrainerId={
                effectiveRole === 'owner' && store.currentOwner?.alsoTrainer
                  ? store.currentOwner.linkedTrainerId
                  : undefined
              }
              trainerLabel={
                effectiveRole === 'owner' && store.currentOwner?.alsoTrainer
                  ? `${store.currentOwner.name} (Gestor + Treinador)`
                  : isOwnerMode
                    ? 'Visão Geral (Todos os Alunos)'
                    : store.activeTrainer.name
              }
              exercises={store.exercises}
              plans={store.plans}
              studentSessions={store.activeStudentSessions}
              onSelectStudent={store.setActiveStudentId}
              onAddStudent={store.addStudent}
              onDeleteStudent={requestDeleteStudent}
              onUpdateStudent={store.updateStudent}
              onSaveAnamnesis={store.saveStudentAnamnesis}
              onShareStudent={setSharingStudent}
              onUpdateWorkoutTitle={store.updateStudentWorkoutTitle}
              onUpdateStudentGender={store.updateStudentGender}
              onToggleExercise={store.toggleStudentExercise}
              onUpdateExerciseTarget={store.updateStudentExerciseTarget}
              onSelectSplit={store.selectStudentSplit}
              onAddSplit={store.addStudentSplit}
              onDeleteSplit={store.deleteStudentSplit}
              onUpdateWeeklySchedule={store.updateStudentWeeklySchedule}
              onClearWorkouts={store.clearStudentWorkouts}
              onRemoveExerciseFromSplit={store.removeExerciseFromSplit}
              onApplyPresetSplits={store.applyPresetSplitsToStudent}
              onApplyGeneratedPlan={store.applyGeneratedPlanToStudent}
              onApplyPresetToStudent={store.applyPlanToStudent}
              onStartStudentWorkout={(student, day) =>
                setRunningWorkout({
                  studentId: student.id,
                  studentName: student.name,
                  planName: 'Ficha do Treinador',
                  day,
                })
              }
              onInspectExercise={handleOpenExercise}
            />
          )}

          {activeTab === 'exercises' && (
            <ExercisesTab
              exercises={store.exercises}
              favorites={store.favorites}
              recentExerciseIds={store.recentExerciseIds}
              isTrainerMode={isTrainerMode}
              activeStudentName={store.activeStudent.name}
              activeStudentGender={store.activeStudent.gender}
              customAnatomy={store.theme.customAnatomy}
              enabledExerciseIds={enabledExerciseIds}
              initialGroupMode={openExercisesInGroupMode}
              onToggleExerciseForStudent={(ex) =>
                store.toggleStudentExercise(store.activeStudent.id, ex)
              }
              onSelectExercise={handleOpenExercise}
              onToggleFavorite={store.toggleFavorite}
              onOpenCreateExercise={() => setShowCreateExercise(true)}
              onStartGroupWorkout={(muscles, chosenExercises) => {
                setOpenExercisesInGroupMode(false);
                setRunningWorkout({
                  studentId: store.activeStudent.id,
                  studentName: store.activeStudent.name,
                  planName: 'Treino por Grupo',
                  day: {
                    id: `group-${Date.now()}`,
                    label: muscles.join(' + '),
                    title: `Treino: ${muscles.join(' + ')}`,
                    focusMuscles: muscles,
                    estimatedMinutes: Math.max(20, chosenExercises.length * 8),
                    exercises: chosenExercises.map((ex) => ({
                      exerciseId: ex.id,
                      sets: ex.defaultSets,
                      reps: ex.defaultReps,
                      restSeconds: ex.defaultRestSeconds,
                      targetWeightKg: ex.defaultWeightKg,
                    })),
                  },
                });
              }}
            />
          )}

          {activeTab === 'workouts' && (
            <WorkoutsTab
              plans={store.plans}
              activePlan={store.activePlan}
              activeStudent={store.activeStudent}
              sessions={store.activeStudentSessions}
              membershipPlans={store.membershipPlans}
              gymClasses={store.gymClasses}
              exercises={store.exercises}
              onSelectPlan={store.setActivePlanId}
              onStartWorkout={(planName, day) =>
                setRunningWorkout({
                  studentId: store.activeStudent.id,
                  studentName: store.activeStudent.name,
                  planName,
                  day,
                })
              }
              onCreatePlan={store.addCustomPlan}
              onInspectExercise={handleOpenExercise}
              onSelectSplit={(splitId) =>
                store.selectStudentSplit(store.activeStudent.id, splitId)
              }
              onCheckIn={() => store.registerCheckIn(store.activeStudent.id, 'app')}
              onToggleClassBooking={(classId) =>
                store.toggleStudentClassBooking(classId, store.activeStudent.id)
              }
              onOpenGroupWorkout={() => {
                setOpenExercisesInGroupMode(true);
                setActiveTab('exercises');
              }}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressTab
              student={store.activeStudent}
              customAnatomy={store.theme.customAnatomy}
              sessions={store.activeStudentSessions}
              exercises={store.exercises}
              recovery={recovery}
              canAddAssessment={!isStudentMode || isPreviewingStudent}
              onLogWeight={(kg) => store.logBodyWeight(store.activeStudent.id, kg)}
              onAddInjury={(muscle, note) =>
                store.addInjury(store.activeStudent.id, muscle, note)
              }
              onToggleInjury={(injuryId) =>
                store.toggleInjuryActive(store.activeStudent.id, injuryId)
              }
              onAddAssessment={(assessment) =>
                store.addBodyAssessment(store.activeStudent.id, assessment)
              }
              onDeleteAssessment={(assessmentId) =>
                store.deleteBodyAssessment(store.activeStudent.id, assessmentId)
              }
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              role={effectiveRole}
              displayName={
                isPreviewingStudent ? store.activeStudent.name : store.authSession.displayName
              }
              profile={store.profile}
              activeTrainer={store.activeTrainer}
              activeStudent={store.activeStudent}
              totalSessions={store.activeStudentSessions.length}
              totalExercises={store.exercises.length}
              totalStudents={store.visibleStudents.length}
              membershipPlans={store.membershipPlans}
              pixConfig={store.pixConfig}
              onUpdateTrainerAvatar={(url) =>
                store.updateTrainer(store.activeTrainer.id, { avatarUrl: url })
              }
              onUpdateStudentAvatar={(url) =>
                store.updateStudentAvatar(store.activeStudent.id, url)
              }
              onUpdateTrainerInfo={(patch) =>
                store.updateTrainer(store.activeTrainer.id, patch)
              }
              onUpdateStudentInfo={(patch) =>
                store.updateStudent(store.activeStudent.id, patch)
              }
              onSaveAnamnesis={(rec) =>
                store.saveStudentAnamnesis(store.activeStudent.id, rec)
              }
              onUpdateOwnerName={(name) => store.updateProfile({ name })}
              onUpdateCompanyProfile={store.updateProfile}
              currentOwner={store.currentOwner}
              onUpdateOwnerHybrid={(patch) =>
                store.updateOwner(store.currentOwner.id, patch)
              }
              onLogout={store.logout}
            />
          )}
          </Suspense>
        </main>

        {/* Bottom Navigation Bar (Responsive for Mobile & Tablet + iOS Safe Area) */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-2xl lg:max-w-3xl z-40 bg-app-root/95 backdrop-blur-xl border-t border-neutral-900 px-2 pt-2 pb-safe">
          <div
            className={`grid gap-1 ${
              navItems.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
            }`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition-all ${
                    isActive
                      ? 'text-orange-500 bg-orange-500/10'
                      : 'text-neutral-500 hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                  <span className="text-[10px] font-bold mt-1">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Exercise Detail Modal */}
        <Suspense fallback={null}>
        {selectedExercise && (
          <ExerciseDetailModal
            exercise={selectedExercise}
            isFavorite={store.favorites.includes(selectedExercise.id)}
            best1RM={store.getBest1RM(selectedExercise.id)}
            goalKg={store.exerciseGoals[selectedExercise.id] || 0}
            history={store.getExerciseHistory(selectedExercise.id)}
            isTrainerMode={isTrainerMode}
            activeStudentName={store.activeStudent.name}
            activeStudentGender={store.activeStudent.gender}
            customAnatomy={store.theme.customAnatomy}
            isEnabledForStudent={enabledExerciseIds.has(selectedExercise.id)}
            onToggleForStudent={() =>
              store.toggleStudentExercise(store.activeStudent.id, selectedExercise)
            }
            onToggleFavorite={() => store.toggleFavorite(selectedExercise.id)}
            onUpdateGoal={(kg) => store.setExerciseGoal(selectedExercise.id, kg)}
            onUpdateMedia={(url, type) =>
              store.updateExerciseMedia(selectedExercise.id, url, type)
            }
            onUpdateYoutubeUrl={(url) =>
              store.updateExerciseYoutubeUrl(selectedExercise.id, url)
            }
            allowYoutubeEmbedForStudent={Boolean(
              store.activeStudent.videoPermissions?.allowYoutubeEmbed
            )}
            allowYoutubeSearchForStudent={Boolean(
              store.activeStudent.videoPermissions?.allowYoutubeSearch
            )}
            onQuickTrain={handleQuickTrainExercise}
            onClose={() => setSelectedExerciseId(null)}
          />
        )}

        {/* Create Exercise Modal */}
        {showCreateExercise && isTrainerMode && (
          <CreateExerciseModal
            onSave={store.addCustomExercise}
            onClose={() => setShowCreateExercise(false)}
          />
        )}

        {/* Share Student QR Code / WhatsApp Modal */}
        {sharingStudent && isTrainerMode && (
          <ShareStudentModal
            student={sharingStudent}
            gymName={store.profile.gymName}
            trainerName={store.activeTrainer.name}
            onClose={() => setSharingStudent(null)}
          />
        )}

        {/* Active Workout Full-Screen Tracker */}
        {runningWorkout && (
          <ActiveWorkout
            studentId={runningWorkout.studentId}
            studentName={runningWorkout.studentName}
            studentGender={store.activeStudent.gender}
            customAnatomy={store.theme.customAnatomy}
            planName={runningWorkout.planName}
            day={runningWorkout.day}
            exercises={store.exercises}
            onFinish={handleFinishWorkout}
            onCancel={() => setRunningWorkout(null)}
          />
        )}
          </Suspense>

        {/* Secure Password-Confirmed Delete Modal + Audit Trail */}
        {pendingDelete && (
          <ConfirmDeleteUserModal
            targetName={pendingDelete.name}
            targetUsername={pendingDelete.username}
            targetRoleLabel={
              pendingDelete.kind === 'trainer'
                ? 'Treinador'
                : pendingDelete.kind === 'owner'
                  ? 'Gestor'
                  : 'Aluno'
            }
            operatorName={store.authSession.displayName}
            operatorRoleLabel={roleLabel}
            onVerifyPassword={store.verifyOperatorPassword}
            onConfirm={(reason) => {
              if (pendingDelete.kind === 'trainer') {
                store.deleteTrainer(pendingDelete.id, reason);
              } else if (pendingDelete.kind === 'owner') {
                store.deleteOwner(pendingDelete.id, reason);
              } else {
                store.deleteStudent(pendingDelete.id, reason);
              }
              setPendingDelete(null);
            }}
            onClose={() => setPendingDelete(null)}
          />
        )}
      </div>
    </div>
  );
}
