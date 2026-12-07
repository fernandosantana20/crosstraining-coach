import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Star,
  ChevronRight,
  ChevronLeft,
  Grid2X2,
  User,
  Dumbbell,
  Plus,
  Check,
  Clock,
  Sparkles,
} from 'lucide-react';
import { AnatomyGender, CustomAnatomyModels, EquipmentCategory, Exercise, MuscleGroup } from '../types';
import { MUSCLE_GROUPS } from '../data/exercises';
import { MuscleAvatar, FullBodyMap } from './MuscleAvatar';
import { ExerciseAnimation } from './ExerciseAnimation';

interface ExercisesTabProps {
  exercises: Exercise[];
  favorites: string[];
  recentExerciseIds: string[];
  isTrainerMode: boolean;
  activeStudentName: string;
  activeStudentGender: AnatomyGender;
  customAnatomy?: CustomAnatomyModels;
  enabledExerciseIds: Set<string>;
  onToggleExerciseForStudent: (ex: Exercise) => void;
  onSelectExercise: (ex: Exercise) => void;
  onToggleFavorite: (id: string) => void;
  onOpenCreateExercise: () => void;
}

const EQUIPMENT_FILTERS: ('Todos' | EquipmentCategory)[] = [
  'Todos',
  'Máquina',
  'Polia / Cabo',
  'Halteres',
  'Barra',
  'Peso Corporal',
  'Cardio',
];

type QuickFilter = 'all' | 'fav' | 'recent' | 'custom';

export const ExercisesTab: React.FC<ExercisesTabProps> = ({
  exercises,
  favorites,
  recentExerciseIds,
  isTrainerMode,
  activeStudentName,
  activeStudentGender,
  customAnatomy,
  enabledExerciseIds,
  onToggleExerciseForStudent,
  onSelectExercise,
  onToggleFavorite,
  onOpenCreateExercise,
}) => {
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'ALL' | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'body'>('grid');
  const [anatomyGender, setAnatomyGender] = useState<AnatomyGender>(activeStudentGender);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setAnatomyGender(activeStudentGender);
  }, [activeStudentGender]);
  const [equipmentFilter, setEquipmentFilter] = useState<'Todos' | EquipmentCategory>('Todos');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');

  const isListingMode =
    selectedMuscle !== null ||
    search.trim().length > 0 ||
    quickFilter !== 'all' ||
    equipmentFilter !== 'Todos';

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (selectedMuscle && selectedMuscle !== 'ALL') {
        const matchesMuscle =
          ex.primaryMuscle === selectedMuscle || ex.secondaryMuscles.includes(selectedMuscle);
        if (!matchesMuscle) return false;
      }
      if (equipmentFilter !== 'Todos' && ex.equipmentCategory !== equipmentFilter) {
        return false;
      }
      if (quickFilter === 'fav' && !favorites.includes(ex.id)) return false;
      if (quickFilter === 'recent' && !recentExerciseIds.includes(ex.id)) return false;
      if (quickFilter === 'custom' && !ex.isCustom) return false;
      if (q) {
        const hay =
          `${ex.name} ${ex.englishName} ${ex.equipment} ${ex.primaryMuscle} ${ex.secondaryMuscles.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [exercises, selectedMuscle, equipmentFilter, quickFilter, favorites, recentExerciseIds, search]);

  const countByMuscle = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const ex of exercises) {
      counts[ex.primaryMuscle] = (counts[ex.primaryMuscle] || 0) + 1;
    }
    return counts;
  }, [exercises]);

  return (
    <div className="space-y-4 pb-24">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">
            Guia de Exercícios
          </h1>
          <p className="text-xs text-neutral-400">
            {isTrainerMode
              ? `Habilite exercícios para ${activeStudentName} ou veja a execução`
              : 'Escolha o músculo para ver o aparelho e a execução'}
          </p>
        </div>
        {isTrainerMode && (
          <button
            type="button"
            onClick={onOpenCreateExercise}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 text-orange-400 border border-orange-500/40 text-xs font-bold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Novo
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar exercício, músculo ou aparelho (ex: Leg Press)..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-neutral-950 border border-neutral-800 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500 transition-colors"
        />
      </div>

      {/* JEFIT-style Quick Filter Strip: Todos | Favoritos | Recentes | Personalizados */}
      <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-neutral-950 border border-neutral-800">
        {[
          { id: 'all' as QuickFilter, label: 'Todos' },
          { id: 'fav' as QuickFilter, label: 'Favoritos', icon: Star },
          { id: 'recent' as QuickFilter, label: 'Recentes', icon: Clock },
          { id: 'custom' as QuickFilter, label: 'Próprios', icon: Sparkles },
        ].map((item) => {
          const active = quickFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setQuickFilter(item.id)}
              className={`py-1.5 rounded-xl text-[11px] font-black transition-colors ${
                active
                  ? 'bg-orange-500 text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Equipment Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {EQUIPMENT_FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setEquipmentFilter(cat)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              equipmentFilter === cat
                ? 'bg-white border-white text-black'
                : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Muscle Selector View */}
      {!isListingMode ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            {/* Masculino / Feminino 3D Model Toggle */}
            <div className="inline-flex bg-neutral-950 p-0.5 rounded-xl border border-neutral-800">
              <button
                type="button"
                onClick={() => setAnatomyGender('male')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${
                  anatomyGender === 'male'
                    ? 'bg-white text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Masculino
              </button>
              <button
                type="button"
                onClick={() => setAnatomyGender('female')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors ${
                  anatomyGender === 'female'
                    ? 'bg-white text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Feminino
              </button>
            </div>

            <div className="inline-flex bg-neutral-950 p-0.5 rounded-xl border border-neutral-800">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-orange-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Grid2X2 className="w-3 h-3" />
                Grade
              </button>
              <button
                type="button"
                onClick={() => setViewMode('body')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors ${
                  viewMode === 'body'
                    ? 'bg-orange-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <User className="w-3 h-3" />
                Corpo
              </button>
            </div>
          </div>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-3 gap-2.5">
              {MUSCLE_GROUPS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMuscle(m.id)}
                  className="group flex flex-col items-center p-2.5 rounded-2xl bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 hover:border-orange-500/60 transition-all active:scale-95"
                >
                  <MuscleAvatar
                    muscle={m.id}
                    gender={anatomyGender}
                    customAnatomy={customAnatomy}
                    size={68}
                  />
                  <span className="mt-1.5 text-xs font-bold text-white group-hover:text-orange-400 transition-colors">
                    {m.label}
                  </span>
                  <span className="text-[10px] text-neutral-500">
                    {countByMuscle[m.id] || 0} exerc.
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setSelectedMuscle('ALL')}
                className="group flex flex-col items-center justify-center p-2.5 rounded-2xl bg-orange-500/15 border border-orange-500/40 hover:border-orange-500 transition-all active:scale-95"
              >
                <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-black mb-1.5">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <span className="text-xs font-black text-white">Ver Todos</span>
                <span className="text-[10px] text-orange-400">{exercises.length} total</span>
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-2">
              <p className="text-center text-xs text-neutral-400">
                Toque diretamente no músculo desejado no modelo {anatomyGender === 'male' ? 'masculino' : 'feminino'}
              </p>
              <FullBodyMap
                gender={anatomyGender}
                customAnatomy={customAnatomy}
                onSelectMuscle={(m) => setSelectedMuscle(m)}
              />
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedMuscle('ALL')}
                  className="text-xs font-bold text-orange-400 hover:underline"
                >
                  Ou ver biblioteca completa ({exercises.length} exercícios) →
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Filtered Exercise List View */
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setSelectedMuscle(null);
                setSearch('');
                setEquipmentFilter('Todos');
                setQuickFilter('all');
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-orange-400 hover:text-orange-300"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar aos músculos
            </button>
            <span className="text-xs text-neutral-400">
              {selectedMuscle && selectedMuscle !== 'ALL' ? (
                <>
                  <strong className="text-white">{selectedMuscle}</strong> •{' '}
                </>
              ) : null}
              {filteredExercises.length} resultado(s)
            </span>
          </div>

          {filteredExercises.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-neutral-950 border border-neutral-800">
              <p className="text-sm font-bold text-white">Nenhum exercício encontrado</p>
              <p className="text-xs text-neutral-500 mt-1">
                {quickFilter === 'custom'
                  ? 'Clique em "+ Novo" no topo para cadastrar um aparelho da sua academia.'
                  : 'Tente limpar os filtros ou buscar por outro aparelho.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredExercises.map((ex) => {
                const fav = favorites.includes(ex.id);
                const enabledForStudent = enabledExerciseIds.has(ex.id);
                return (
                  <div
                    key={ex.id}
                    onClick={() => onSelectExercise(ex)}
                    className={`flex items-center gap-3 p-2.5 rounded-2xl bg-neutral-950 hover:bg-neutral-900 border cursor-pointer transition-all active:scale-[0.99] ${
                      isTrainerMode && enabledForStudent
                        ? 'border-orange-500/60'
                        : 'border-neutral-800 hover:border-orange-500/40'
                    }`}
                  >
                    <div className="w-24 shrink-0">
                      {ex.customMediaUrl && ex.customMediaType === 'image' ? (
                        <img
                          src={ex.customMediaUrl}
                          alt={ex.name}
                          className="w-24 h-20 object-cover rounded-xl border border-neutral-800"
                        />
                      ) : (
                        <ExerciseAnimation
                          animationType={ex.animationType}
                          primaryMuscle={ex.primaryMuscle}
                          gender={anatomyGender}
                          customAnatomy={customAnatomy}
                          exerciseName={ex.name}
                          compact
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{ex.name}</h3>
                      <p className="text-[11px] text-orange-400 font-medium truncate mt-0.5 flex items-center gap-1">
                        <Dumbbell className="w-3 h-3 shrink-0" />
                        {ex.equipment}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-neutral-900 text-neutral-200 border border-neutral-800">
                          {ex.primaryMuscle}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-neutral-900 text-neutral-400">
                          {ex.difficulty}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-2 shrink-0">
                      {isTrainerMode ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleExerciseForStudent(ex);
                          }}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black flex items-center gap-0.5 transition-colors ${
                            enabledForStudent
                              ? 'bg-orange-500 text-black'
                              : 'bg-white text-black hover:bg-neutral-200'
                          }`}
                          title={`Habilitar para ${activeStudentName}`}
                        >
                          {enabledForStudent ? (
                            <>
                              <Check className="w-3 h-3 stroke-[3]" /> Ativo
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3 stroke-[3]" /> Aluno
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(ex.id);
                          }}
                          className="p-1 text-neutral-500 hover:text-orange-400"
                          aria-label="Favoritar"
                        >
                          <Star
                            className={`w-4 h-4 ${fav ? 'fill-orange-500 text-orange-500' : ''}`}
                          />
                        </button>
                      )}
                      <ChevronRight className="w-4 h-4 text-neutral-500" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
