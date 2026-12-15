import React, { useRef, useState } from 'react';
import { X, Camera, Trash2 } from 'lucide-react';
import { AnimationType, EquipmentCategory, Exercise, MuscleGroup } from '../types';
import { MUSCLE_GROUPS } from '../data/exercises';

interface CreateExerciseModalProps {
  onSave: (exercise: Exercise) => void;
  onClose: () => void;
}

const DEFAULT_ANIM_BY_MUSCLE: Record<MuscleGroup, AnimationType> = {
  Peito: 'bench_press',
  Costas: 'lat_pulldown',
  Ombros: 'shoulder_press',
  Bíceps: 'bicep_curl',
  Tríceps: 'tricep_pushdown',
  Antebraço: 'wrist_curl',
  Abdômen: 'crunch',
  Pernas: 'leg_press',
  Glúteos: 'hip_thrust',
  Panturrilhas: 'calf_raise',
  Cardio: 'cardio_run',
};

export const CreateExerciseModal: React.FC<CreateExerciseModalProps> = ({
  onSave,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [primaryMuscle, setPrimaryMuscle] = useState<MuscleGroup>('Peito');
  const [equipment, setEquipment] = useState('');
  const [equipmentCategory, setEquipmentCategory] = useState<EquipmentCategory>('Máquina');
  const [machineSetup, setMachineSetup] = useState('');
  const [instructions, setInstructions] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | undefined>(undefined);
  const [mediaType, setMediaType] = useState<'image' | 'video' | undefined>(undefined);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleMediaPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type.startsWith('video/')) {
      setMediaUrl(URL.createObjectURL(file));
      setMediaType('video');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 720 / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setMediaUrl(canvas.toDataURL('image/jpeg', 0.78));
        setMediaType('image');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !equipment.trim()) return;

    const steps = instructions
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const newExercise: Exercise = {
      id: `custom-ex-${Date.now()}`,
      name: name.trim(),
      englishName: 'Exercício Personalizado',
      primaryMuscle,
      secondaryMuscles: [],
      equipment: equipment.trim(),
      equipmentCategory,
      machineSetup:
        machineSetup.trim() ||
        'Ajuste o banco e a carga conforme orientação do treinador da academia.',
      difficulty: 'Intermediário',
      steps:
        steps.length > 0
          ? steps
          : [
              'Posicione-se corretamente no aparelho mantendo a postura firme.',
              'Execute o movimento de forma controlada na subida e na descida.',
            ],
      tips: ['Mantenha a respiração constante e evite compensações com a coluna.'],
      breathing: 'Expire na fase de força; inspire no retorno controlado.',
      animationType: DEFAULT_ANIM_BY_MUSCLE[primaryMuscle],
      defaultSets: 3,
      defaultReps: 12,
      defaultRestSeconds: 60,
      defaultWeightKg: 20,
      isCustom: true,
      customMediaUrl: mediaUrl,
      customMediaType: mediaType,
      youtubeUrl: youtubeUrl.trim() || undefined,
    };

    onSave(newExercise);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md max-h-[85dvh] bg-neutral-950 border border-neutral-800 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-black">
          <h3 className="text-sm font-black text-white">Cadastrar Novo Exercício</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-3">
          <div>
            <label className="text-xs font-bold text-neutral-300">Nome do Exercício</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Supino Articulado Máquina"
              className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-neutral-300">Músculo Principal</label>
              <select
                value={primaryMuscle}
                onChange={(e) => setPrimaryMuscle(e.target.value as MuscleGroup)}
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white"
              >
                {MUSCLE_GROUPS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-300">Categoria</label>
              <select
                value={equipmentCategory}
                onChange={(e) => setEquipmentCategory(e.target.value as EquipmentCategory)}
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white"
              >
                <option value="Máquina">Máquina</option>
                <option value="Polia / Cabo">Polia / Cabo</option>
                <option value="Halteres">Halteres</option>
                <option value="Barra">Barra</option>
                <option value="Peso Corporal">Peso Corporal</option>
                <option value="Cardio">Cardio</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-300">
              Qual Aparelho Usar na Academia
            </label>
            <input
              type="text"
              required
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              placeholder="Ex: Máquina Supino Vertical Articulado"
              className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-300">
              Foto ou Vídeo Real do Aparelho (opcional)
            </label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleMediaPick}
              className="hidden"
            />
            {mediaUrl ? (
              <div className="mt-1.5 relative rounded-xl overflow-hidden border border-orange-500/40 bg-black">
                {mediaType === 'video' ? (
                  <video src={mediaUrl} className="w-full h-32 object-cover" controls />
                ) : (
                  <img src={mediaUrl} alt="Aparelho" className="w-full h-32 object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMediaUrl(undefined);
                    setMediaType(undefined);
                  }}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/80 text-white hover:text-orange-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="mt-1 w-full py-2.5 rounded-xl bg-black border border-dashed border-neutral-700 hover:border-orange-500 text-xs font-bold text-neutral-300 flex items-center justify-center gap-2 transition-colors"
              >
                <Camera className="w-4 h-4 text-orange-500" />
                Tirar Foto ou Escolher Vídeo da Galeria
              </button>
            )}
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-300">
              Link do YouTube — Vídeo Embutido (opcional)
            </label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="Ex: https://youtu.be/... (visível ao aluno se liberado no Gestor)"
              className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-300">
              Como Ajustar o Aparelho
            </label>
            <textarea
              rows={2}
              value={machineSetup}
              onChange={(e) => setMachineSetup(e.target.value)}
              placeholder="Ex: Regule o banco para que as alças fiquem na linha média do peitoral."
              className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-300">
              Passo a Passo (um passo por linha)
            </label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder={'Apoie bem as costas no encosto.\nEmpurre as manoplas até quase estender os braços.'}
              className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div className="p-4 border-t border-neutral-800 bg-black">
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-black font-black text-sm"
          >
            Salvar Exercício no Guia
          </button>
        </div>
      </form>
    </div>
  );
};
