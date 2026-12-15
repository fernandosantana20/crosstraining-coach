import React, { useState } from 'react';
import { Camera, Check, Ruler, X } from 'lucide-react';
import { BodyAssessment } from '../types';
import { ImageEditorModal } from './ImageEditorModal';

interface AssessmentModalProps {
  studentName: string;
  initialWeightKg: number;
  onSave: (assessment: Omit<BodyAssessment, 'id' | 'bmi'>) => void;
  onClose: () => void;
}

export const AssessmentModal: React.FC<AssessmentModalProps> = ({
  studentName,
  initialWeightKg,
  onSave,
  onClose,
}) => {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [weightKg, setWeightKg] = useState(String(initialWeightKg || 72));
  const [heightCm, setHeightCm] = useState('175');
  const [bodyFatPct, setBodyFatPct] = useState('');
  const [chestCm, setChestCm] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [abdomenCm, setAbdomenCm] = useState('');
  const [hipCm, setHipCm] = useState('');
  const [leftArmCm, setLeftArmCm] = useState('');
  const [rightArmCm, setRightArmCm] = useState('');
  const [leftThighCm, setLeftThighCm] = useState('');
  const [rightThighCm, setRightThighCm] = useState('');
  const [calfCm, setCalfCm] = useState('');
  const [notes, setNotes] = useState('');
  const [frontPhotoUrl, setFrontPhotoUrl] = useState<string | undefined>(undefined);
  const [sidePhotoUrl, setSidePhotoUrl] = useState<string | undefined>(undefined);
  const [backPhotoUrl, setBackPhotoUrl] = useState<string | undefined>(undefined);

  const [photoEditorSlot, setPhotoEditorSlot] = useState<'front' | 'side' | 'back' | null>(null);

  const parsedWeight = parseFloat(weightKg.replace(',', '.')) || 70;
  const parsedHeight = parseFloat(heightCm.replace(',', '.')) || 175;
  const previewBmi = (parsedWeight / Math.pow(parsedHeight / 100, 2)).toFixed(1);

  const parseOpt = (v: string): number | undefined => {
    const n = parseFloat(v.replace(',', '.'));
    return !Number.isNaN(n) && n > 0 ? n : undefined;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      dateISO: new Date(`${date}T12:00:00`).toISOString(),
      weightKg: parsedWeight,
      heightCm: parsedHeight,
      bodyFatPct: parseOpt(bodyFatPct),
      measurements: {
        chestCm: parseOpt(chestCm),
        waistCm: parseOpt(waistCm),
        abdomenCm: parseOpt(abdomenCm),
        hipCm: parseOpt(hipCm),
        leftArmCm: parseOpt(leftArmCm),
        rightArmCm: parseOpt(rightArmCm),
        leftThighCm: parseOpt(leftThighCm),
        rightThighCm: parseOpt(rightThighCm),
        calfCm: parseOpt(calfCm),
      },
      notes: notes.trim() || undefined,
      frontPhotoUrl,
      sidePhotoUrl,
      backPhotoUrl,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-neutral-950 border border-neutral-800 shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]">
        <div className="px-5 py-4 border-b border-neutral-900 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Ruler className="w-4 h-4 text-orange-500" />
              Nova Avaliação Física
            </h3>
            <p className="text-[11px] text-neutral-400">
              {studentName} • IMC calculado:{' '}
              <span className="text-orange-400 font-bold">{previewBmi}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1">Data</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1">
                % Gordura (opcional)
              </label>
              <input
                type="number"
                step="0.1"
                value={bodyFatPct}
                onChange={(e) => setBodyFatPct(e.target.value)}
                placeholder="Ex: 15.2"
                className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1">
                Peso (kg)
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1">
                Altura (cm)
              </label>
              <input
                type="number"
                required
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-orange-400 mb-2">
              Perimetria Corporal (cm)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                ['Peitoral', chestCm, setChestCm],
                ['Cintura', waistCm, setWaistCm],
                ['Abdômen', abdomenCm, setAbdomenCm],
                ['Quadril', hipCm, setHipCm],
                ['Braço Esq.', leftArmCm, setLeftArmCm],
                ['Braço Dir.', rightArmCm, setRightArmCm],
                ['Coxa Esq.', leftThighCm, setLeftThighCm],
                ['Coxa Dir.', rightThighCm, setRightThighCm],
                ['Panturrilha', calfCm, setCalfCm],
              ].map(([label, val, setter]) => (
                <div key={label as string}>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">
                    {label as string}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={val as string}
                    onChange={(e) =>
                      (setter as React.Dispatch<React.SetStateAction<string>>)(e.target.value)
                    }
                    placeholder="cm"
                    className="w-full px-2.5 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-orange-400 mb-2">
              Fotos de Evolução (Antes x Depois)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['front', 'Frente', frontPhotoUrl],
                  ['side', 'Lado', sidePhotoUrl],
                  ['back', 'Costas', backPhotoUrl],
                ] as const
              ).map(([slot, label, url]) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setPhotoEditorSlot(slot)}
                  className="aspect-[3/4] rounded-2xl bg-black border border-neutral-800 hover:border-orange-500 overflow-hidden flex flex-col items-center justify-center gap-1 relative"
                >
                  {url ? (
                    <img src={url} alt={label} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <Camera className="w-4 h-4 text-orange-500" />
                      <span className="text-[10px] font-bold text-neutral-400">{label}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-neutral-400 block mb-1">
              Observações do Avaliador
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Postura, composição corporal, metas para os próximos 30 dias..."
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-black font-black text-xs flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Salvar Avaliação Física
          </button>
        </form>
      </div>

      {photoEditorSlot && (
        <ImageEditorModal
          title={`Foto de Evolução — ${
            photoEditorSlot === 'front'
              ? 'Frente'
              : photoEditorSlot === 'side'
              ? 'Lado'
              : 'Costas'
          }`}
          initialImageUrl={
            photoEditorSlot === 'front'
              ? frontPhotoUrl
              : photoEditorSlot === 'side'
              ? sidePhotoUrl
              : backPhotoUrl
          }
          shape="square"
          onSave={(url) => {
            if (photoEditorSlot === 'front') setFrontPhotoUrl(url);
            else if (photoEditorSlot === 'side') setSidePhotoUrl(url);
            else setBackPhotoUrl(url);
            setPhotoEditorSlot(null);
          }}
          onClose={() => setPhotoEditorSlot(null)}
        />
      )}
    </div>
  );
};
