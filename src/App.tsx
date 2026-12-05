import React, { useMemo, useState } from 'react';
import { Dumbbell, ClipboardList, BarChart3, User, Users, CheckCircle2, X, Cloud } from 'lucide-react';
import { AppTab, Exercise, Student, WorkoutDay, WorkoutSession } from './types';
import { useAppStore } from './store/useAppStore';
import { TrainerTab } from './components/TrainerTab';
import { ExercisesTab } from './components/ExercisesTab';
import { WorkoutsTab } from './components/WorkoutsTab';
import { ProgressTab } from './components/ProgressTab';
import { ProfileTab } from './components/ProfileTab';
import { ExerciseDetailModal } from './components/ExerciseDetailModal';
import { ActiveWorkout } from './components/ActiveWorkout';
import { CreateExerciseModal } from './components/CreateExerciseModal';
import { ShareStudentModal } from './components/ShareStudentModal';

export default function App() {
  const store = useAppStore();
  const [activeTab, setActiveTab] = useState<AppTab>(
    store.role === 'trainer' ? 'trainer' : 'workouts'
  );
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [showCreateExercise, setShowCreateExercise] = useState(false);
  const [sharingStudent, setSharingStudent] = useState<Student | null>(null);
  const [runningWorkout, setRunningWorkout] = useState<{
    studentId: string;
    studentName: string;
    planName: string;
    day: WorkoutDay;
  } | null>(null);

  const isTrainerMode = store.role === 'trainer';

  const selectedExercise = useMemo(
    () => store.exercises.find((e) => e.id === selectedExerciseId) || null,
    [store.exercises, selectedExerciseId]
  );

  const enabledExerciseIds = useMemo(
    () => new Set(store.activeStudent.enabledExercises.map((e) => e.exerciseId)),
    [store.activeStudent.enabledExercises]
  );

  const handleOpenExercise = (ex: Exercise) => {
    store.markExerciseRecent(ex.id);
    setSelectedExerciseId(ex.id);
  };

  const handleToggleRole = () => {
    const nextRole = isTrainerMode ? 'student' : 'trainer';
    store.setRole(nextRole);
    if (nextRole === 'student' && activeTab === 'trainer') {
      setActiveTab('workouts');
    } else if (nextRole === 'trainer') {
      setActiveTab('trainer');
    }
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

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = isTrainerMode
    ? [
        { id: 'trainer', label: 'Treinador', icon: Users },
        { id: 'exercises', label: 'Exercícios', icon: Dumbbell },
        { id: 'workouts', label: 'Treinos', icon: ClipboardList },
        { id: 'progress', label: 'Evolução', icon: BarChart3 },
        { id: 'profile', label: 'Perfil', icon: User },
      ]
    : [
        { id: 'workouts', label: 'Meu Treino', icon: ClipboardList },
        { id: 'exercises', label: 'Exercícios', icon: Dumbbell },
        { id: 'progress', label: 'Evolução', icon: BarChart3 },
        { id: 'profile', label: 'Perfil', icon: User },
      ];

  return (
    <div className="min-h-screen bg-black text-white flex justify-center">
      {/* Mobile-First App Shell — Strictly Black, White & Orange */}
      <div className="w-full max-w-md min-h-screen bg-black border-x border-neutral-900 flex flex-col relative shadow-2xl">
        {/* Top App Brand Header */}
        <header className="sticky top-0 z-30 px-4 py-3 bg-black/95 backdrop-blur-lg border-b border-neutral-900 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                <Dumbbell className="w-4 h-4 text-black stroke-[2.5]" />
              </div>
              <div>
                <span className="text-sm font-black tracking-tight text-white block leading-none">
                  CrossTraining <span className="text-orange-500">Coach</span>
                </span>
                <span className="text-[10px] text-neutral-400 font-medium flex items-center gap-1.5">
                  {store.profile.gymName}
                  {store.cloudStatus === 'synced' && (
                    <span className="inline-flex items-center gap-0.5 text-orange-400 font-bold">
                      • <Cloud className="w-2.5 h-2.5" /> Nuvem
                    </span>
                  )}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleRole}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-black border transition-all active:scale-95 ${
                isTrainerMode
                  ? 'bg-orange-500 text-black border-orange-400'
                  : 'bg-neutral-950 text-white border-neutral-800 hover:border-orange-500'
              }`}
              title="Alternar entre Modo Treinador e Modo Aluno"
            >
              {isTrainerMode ? 'Modo Treinador' : 'Modo Aluno'}
            </button>
          </div>

          {/* Active Student Indicator Strip */}
          <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
              <span className="text-[11px] text-neutral-400 shrink-0">Aluno ativo:</span>
              <span className="text-xs font-black text-white truncate">
                {store.activeStudent.name}
              </span>
            </div>
            {isTrainerMode && activeTab !== 'trainer' && (
              <button
                type="button"
                onClick={() => setActiveTab('trainer')}
                className="text-[11px] font-bold text-orange-400 hover:underline shrink-0 ml-2"
              >
                Trocar
              </button>
            )}
          </div>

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
        <main className="flex-1 px-4 pt-4">
          {activeTab === 'trainer' && isTrainerMode && (
            <TrainerTab
              students={store.students}
              activeStudent={store.activeStudent}
              exercises={store.exercises}
              plans={store.plans}
              onSelectStudent={store.setActiveStudentId}
              onAddStudent={store.addStudent}
              onDeleteStudent={store.deleteStudent}
              onShareStudent={setSharingStudent}
              onUpdateWorkoutTitle={store.updateStudentWorkoutTitle}
              onUpdateStudentGender={store.updateStudentGender}
              onToggleExercise={store.toggleStudentExercise}
              onUpdateExerciseTarget={store.updateStudentExerciseTarget}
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
              enabledExerciseIds={enabledExerciseIds}
              onToggleExerciseForStudent={(ex) =>
                store.toggleStudentExercise(store.activeStudent.id, ex)
              }
              onSelectExercise={handleOpenExercise}
              onToggleFavorite={store.toggleFavorite}
              onOpenCreateExercise={() => setShowCreateExercise(true)}
            />
          )}

          {activeTab === 'workouts' && (
            <WorkoutsTab
              plans={store.plans}
              activePlan={store.activePlan}
              activeStudent={store.activeStudent}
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
            />
          )}

          {activeTab === 'progress' && (
            <ProgressTab
              student={store.activeStudent}
              sessions={store.activeStudentSessions}
              exercises={store.exercises}
              recovery={recovery}
              onLogWeight={(kg) => store.logBodyWeight(store.activeStudent.id, kg)}
              onAddInjury={(muscle, note) =>
                store.addInjury(store.activeStudent.id, muscle, note)
              }
              onToggleInjury={(injuryId) =>
                store.toggleInjuryActive(store.activeStudent.id, injuryId)
              }
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              role={store.role}
              profile={store.profile}
              totalSessions={store.sessions.length}
              totalExercises={store.exercises.length}
              totalStudents={store.students.length}
              onSetRole={(r) => {
                store.setRole(r);
                if (r === 'trainer') setActiveTab('trainer');
              }}
              onUpdateProfile={store.updateProfile}
              onResetDemoData={store.resetDemoData}
            />
          )}
        </main>

        {/* Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 bg-black/95 backdrop-blur-xl border-t border-neutral-900 px-2 pt-2 pb-safe">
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
            isEnabledForStudent={enabledExerciseIds.has(selectedExercise.id)}
            onToggleForStudent={() =>
              store.toggleStudentExercise(store.activeStudent.id, selectedExercise)
            }
            onToggleFavorite={() => store.toggleFavorite(selectedExercise.id)}
            onUpdateGoal={(kg) => store.setExerciseGoal(selectedExercise.id, kg)}
            onUpdateMedia={(url, type) =>
              store.updateExerciseMedia(selectedExercise.id, url, type)
            }
            onQuickTrain={handleQuickTrainExercise}
            onClose={() => setSelectedExerciseId(null)}
          />
        )}

        {/* Create Exercise Modal */}
        {showCreateExercise && (
          <CreateExerciseModal
            onSave={store.addCustomExercise}
            onClose={() => setShowCreateExercise(false)}
          />
        )}

        {/* Share Student QR Code / WhatsApp Modal */}
        {sharingStudent && (
          <ShareStudentModal
            student={sharingStudent}
            gymName={store.profile.gymName}
            trainerName={store.profile.name}
            onClose={() => setSharingStudent(null)}
          />
        )}

        {/* Active Workout Full-Screen Tracker */}
        {runningWorkout && (
          <ActiveWorkout
            studentId={runningWorkout.studentId}
            studentName={runningWorkout.studentName}
            studentGender={store.activeStudent.gender}
            planName={runningWorkout.planName}
            day={runningWorkout.day}
            exercises={store.exercises}
            onFinish={handleFinishWorkout}
            onCancel={() => setRunningWorkout(null)}
          />
        )}
      </div>
    </div>
  );
}
