import React, { useState } from 'react';
import { AlertTriangle, Check, HeartPulse, ShieldCheck, X } from 'lucide-react';
import { AnamnesisRecord, Student } from '../types';
import { formatDateBR } from '../utils/billing';

interface AnamnesisModalProps {
  student: Student;
  onSave: (record: Omit<AnamnesisRecord, 'updatedAtISO'>) => void;
  onClose: () => void;
}

const PARQ_QUESTIONS: {
  key: keyof Pick<
    AnamnesisRecord,
    | 'hasHeartCondition'
    | 'hasChestPain'
    | 'hasHypertension'
    | 'hasJointIssue'
    | 'takesMedication'
    | 'hasRecentSurgery'
  >;
  label: string;
}[] = [
  { key: 'hasHeartCondition', label: 'Possui alguma condição cardíaca diagnosticada?' },
  { key: 'hasChestPain', label: 'Sente dor no peito ao praticar atividade física?' },
  { key: 'hasHypertension', label: 'Possui pressão alta (hipertensão) ou diabetes?' },
  { key: 'hasJointIssue', label: 'Possui problema ósseo, articular ou na coluna?' },
  { key: 'takesMedication', label: 'Faz uso contínuo de algum medicamento?' },
  { key: 'hasRecentSurgery', label: 'Passou por cirurgia nos últimos 6 meses?' },
];

export const AnamnesisModal: React.FC<AnamnesisModalProps> = ({
  student,
  onSave,
  onClose,
}) => {
  const existing = student.anamnesis;
  const [answers, setAnswers] = useState({
    hasHeartCondition: existing?.hasHeartCondition ?? false,
    hasChestPain: existing?.hasChestPain ?? false,
    hasHypertension: existing?.hasHypertension ?? false,
    hasJointIssue: existing?.hasJointIssue ?? false,
    takesMedication: existing?.takesMedication ?? false,
    hasRecentSurgery: existing?.hasRecentSurgery ?? false,
  });
  const [medicalClearance, setMedicalClearance] = useState(existing?.medicalClearance ?? true);
  const [emergencyContactName, setEmergencyContactName] = useState(
    existing?.emergencyContactName || ''
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    existing?.emergencyContactPhone || ''
  );
  const [observations, setObservations] = useState(existing?.observations || '');
  const [acceptedTerms, setAcceptedTerms] = useState(existing?.acceptedTerms ?? false);
  const [error, setError] = useState<string | null>(null);

  const hasRiskAlert = Object.values(answers).some(Boolean);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setError('É necessário aceitar o Termo de Responsabilidade para salvar a Anamnese.');
      return;
    }
    setError(null);
    onSave({
      ...answers,
      medicalClearance,
      emergencyContactName: emergencyContactName.trim() || undefined,
      emergencyContactPhone: emergencyContactPhone.trim() || undefined,
      observations: observations.trim() || undefined,
      acceptedTerms,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md max-h-[85dvh] rounded-3xl bg-neutral-950 border border-orange-500/50 shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-neutral-800 bg-black flex items-center justify-between">
          <div className="min-w-0">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-orange-500 shrink-0" />
              Anamnese / PAR-Q — {student.name}
            </h3>
            <p className="text-[10px] text-neutral-400 mt-0.5">
              {existing
                ? `Última atualização em ${formatDateBR(existing.updatedAtISO)}`
                : 'Questionário de prontidão para atividade física e termo digital'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {hasRiskAlert && (
            <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/40 flex items-start gap-2 text-[11px] text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <p>
                <strong>Atenção Médica:</strong> 1 ou mais respostas "Sim" no PAR-Q. Recomenda-se
                atestado de liberação médica e acompanhamento próximo do treinador.
              </p>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
              Questionário PAR-Q (Saúde)
            </p>
            {PARQ_QUESTIONS.map((q) => {
              const val = answers[q.key];
              return (
                <div
                  key={q.key}
                  className="p-2.5 rounded-xl bg-black border border-neutral-800 flex items-center justify-between gap-3"
                >
                  <span className="text-[11px] text-neutral-200 leading-snug">{q.label}</span>
                  <div className="flex gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.key]: false }))}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                        !val
                          ? 'bg-white text-black border-white'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800'
                      }`}
                    >
                      Não
                    </button>
                    <button
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.key]: true }))}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                        val
                          ? 'bg-orange-500 text-black border-orange-400'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800'
                      }`}
                    >
                      Sim
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-black border border-neutral-800 cursor-pointer">
            <span className="text-xs font-bold text-white">Possui liberação médica / atestado?</span>
            <input
              type="checkbox"
              checked={medicalClearance}
              onChange={(e) => setMedicalClearance(e.target.checked)}
              className="w-4 h-4 accent-orange-500"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1">
                Contato de Emergência
              </label>
              <input
                type="text"
                value={emergencyContactName}
                onChange={(e) => setEmergencyContactName(e.target.value)}
                placeholder="Nome (ex: Mãe / Cônjuge)"
                className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1">
                Telefone Emergência
              </label>
              <input
                type="tel"
                value={emergencyContactPhone}
                onChange={(e) => setEmergencyContactPhone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-neutral-400 block mb-1">
              Alergias / Observações Médicas
            </label>
            <textarea
              rows={2}
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="Detalhes sobre cirurgias, dores articulares, alergias..."
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white resize-none focus:outline-none focus:border-orange-500"
            />
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-orange-500/10 border border-orange-500/40 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                setError(null);
              }}
              className="w-4 h-4 mt-0.5 accent-orange-500 shrink-0"
            />
            <span className="text-[11px] text-neutral-200 leading-relaxed">
              <strong className="text-white flex items-center gap-1 mb-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />
                Termo de Responsabilidade Digital
              </strong>
              Declaro que as informações acima são verdadeiras e assumo responsabilidade pela
              prática das atividades físicas orientadas na academia.
            </span>
          </label>

          {error && <p className="text-[11px] font-bold text-orange-400">{error}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-black font-black text-xs flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Salvar Anamnese & Termo
          </button>
        </form>
      </div>
    </div>
  );
};
