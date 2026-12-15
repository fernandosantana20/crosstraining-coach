import React, { useState } from 'react';
import { Pencil, X, Check } from 'lucide-react';
import { Student, TrainerAccount } from '../types';
import { formatCPF, isCompleteCPF, findBySameCPF } from '../utils/cpf';
import { AddressWithCepField } from './AddressWithCepField';

interface EditStudentModalProps {
  student: Student;
  trainers?: TrainerAccount[];
  existingStudents?: Student[];
  canReassignTrainer?: boolean;
  showVideoPermissions?: boolean;
  onSave: (
    patch: Partial<
      Pick<
        Student,
        | 'name'
        | 'username'
        | 'trainerId'
        | 'gender'
        | 'goal'
        | 'level'
        | 'bodyWeightKg'
        | 'notes'
        | 'cpf'
        | 'birthDate'
        | 'address'
        | 'videoPermissions'
      >
    >
  ) => void;
  onClose: () => void;
}

export const EditStudentModal: React.FC<EditStudentModalProps> = ({
  student,
  trainers = [],
  existingStudents = [],
  canReassignTrainer = false,
  showVideoPermissions = false,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(student.name);
  const [username, setUsername] = useState(student.username);
  const [cpf, setCpf] = useState(formatCPF(student.cpf || ''));
  const [birthDate, setBirthDate] = useState(student.birthDate || '');
  const [address, setAddress] = useState(student.address || '');
  const [cpfError, setCpfError] = useState<string | null>(null);
  const [trainerId, setTrainerId] = useState(student.trainerId);
  const [gender, setGender] = useState<Student['gender']>(student.gender);
  const [goal, setGoal] = useState<Student['goal']>(student.goal);
  const [level, setLevel] = useState<Student['level']>(student.level);
  const [weight, setWeight] = useState(String(student.bodyWeightKg));
  const [notes, setNotes] = useState(student.notes);
  const [allowYoutubeEmbed, setAllowYoutubeEmbed] = useState(
    Boolean(student.videoPermissions?.allowYoutubeEmbed)
  );
  const [allowYoutubeSearch, setAllowYoutubeSearch] = useState(
    Boolean(student.videoPermissions?.allowYoutubeSearch)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!isCompleteCPF(cpf)) {
      setCpfError('Informe um CPF válido (11 dígitos).');
      return;
    }
    const dupStudent = findBySameCPF(existingStudents, cpf, student.id);
    if (dupStudent) {
      setCpfError(
        `Este CPF já pertence ao aluno ${dupStudent.name}. Não é permitido ter dois alunos com o mesmo CPF.`
      );
      return;
    }
    setCpfError(null);
    onSave({
      name: name.trim(),
      username: username.trim().toLowerCase() || student.username,
      cpf: formatCPF(cpf),
      birthDate: birthDate || undefined,
      address: address.trim() || undefined,
      trainerId: canReassignTrainer ? trainerId : student.trainerId,
      gender,
      goal,
      level,
      bodyWeightKg: Math.max(30, parseFloat(weight) || student.bodyWeightKg),
      notes: notes.trim(),
      ...(showVideoPermissions
        ? {
            videoPermissions: {
              allowYoutubeEmbed,
              allowYoutubeSearch,
            },
          }
        : {}),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-3">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md max-h-[85dvh] bg-neutral-950 border border-orange-500/50 rounded-3xl flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-black">
          <div className="flex items-center gap-2">
            <Pencil className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-black text-white">Editar Dados do Aluno</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-3">
          <div>
            <label className="text-xs font-bold text-neutral-300">Nome Completo</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold text-neutral-300">
                CPF <span className="text-orange-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                value={cpf}
                onChange={(e) => {
                  setCpf(formatCPF(e.target.value));
                  setCpfError(null);
                }}
                placeholder="000.000.000-00"
                maxLength={14}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
              />
              {cpfError && <p className="text-[10px] text-orange-400 mt-0.5">{cpfError}</p>}
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-300">Data de Nascimento</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <AddressWithCepField
            address={address}
            onChangeAddress={setAddress}
            addressLabel="Endereço (Rua, Nº, Bairro, Cidade/UF)"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold text-neutral-300">Usuário (Login)</label>
              <input
                type="text"
                autoCapitalize="none"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-300">Peso (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-bold text-neutral-400">Anatomia 3D</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Student['gender'])}
                className="mt-1 w-full px-2 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                <option value="male">Masculino</option>
                <option value="female">Feminino</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-neutral-400">Objetivo</label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as Student['goal'])}
                className="mt-1 w-full px-2 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                <option value="Hipertrofia">Hipertrofia</option>
                <option value="Definição">Definição</option>
                <option value="Força">Força</option>
                <option value="Emagrecimento">Emagrecimento</option>
                <option value="Condicionamento">Condicionamento</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-neutral-400">Nível</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as Student['level'])}
                className="mt-1 w-full px-2 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                <option value="Iniciante">Iniciante</option>
                <option value="Intermediário">Intermediário</option>
                <option value="Avançado">Avançado</option>
              </select>
            </div>
          </div>

          {canReassignTrainer && trainers.length > 0 && (
            <div>
              <label className="text-xs font-bold text-neutral-300">Treinador Responsável</label>
              <select
                value={trainerId}
                onChange={(e) => setTrainerId(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-xs text-white"
              >
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-neutral-300">Observações / Restrições</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          {showVideoPermissions && (
            <div className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-2.5">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-orange-400">
                  Vídeos do YouTube para este Aluno
                </div>
                <p className="text-[10px] text-neutral-500 mt-0.5">
                  Marque abaixo o que deve aparecer na tela do aluno. Desmarcado = oculto para o aluno.
                </p>
              </div>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowYoutubeEmbed}
                  onChange={(e) => setAllowYoutubeEmbed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-orange-500 shrink-0"
                />
                <span className="text-xs text-neutral-200 leading-snug">
                  <strong className="text-white">Vídeo embutido do YouTube</strong>
                  <span className="block text-[10px] text-neutral-400">
                    Exibe o player interno com o link do YouTube cadastrado pelo treinador/gestor.
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowYoutubeSearch}
                  onChange={(e) => setAllowYoutubeSearch(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-orange-500 shrink-0"
                />
                <span className="text-xs text-neutral-200 leading-snug">
                  <strong className="text-white">Botão de busca de vídeo no YouTube</strong>
                  <span className="block text-[10px] text-neutral-400">
                    Exibe o botão "Ver vídeo demonstrativo no YouTube (Grátis)" no exercício.
                  </span>
                </span>
              </label>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-neutral-800 bg-black flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-neutral-900 text-neutral-300 text-xs font-bold"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            Salvar Alterações
          </button>
        </div>
      </form>
    </div>
  );
};

interface EditTrainerModalProps {
  trainer: TrainerAccount;
  existingTrainers?: TrainerAccount[];
  onSave: (
    patch: Partial<
      Pick<TrainerAccount, 'name' | 'username' | 'specialty' | 'cref' | 'cpf' | 'birthDate' | 'address'>
    >
  ) => void;
  onClose: () => void;
}

export const EditTrainerModal: React.FC<EditTrainerModalProps> = ({
  trainer,
  existingTrainers = [],
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(trainer.name);
  const [username, setUsername] = useState(trainer.username);
  const [cpf, setCpf] = useState(formatCPF(trainer.cpf || ''));
  const [birthDate, setBirthDate] = useState(trainer.birthDate || '');
  const [address, setAddress] = useState(trainer.address || '');
  const [cpfError, setCpfError] = useState<string | null>(null);
  const [specialty, setSpecialty] = useState(trainer.specialty);
  const [cref, setCref] = useState(trainer.cref || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!isCompleteCPF(cpf)) {
      setCpfError('Informe um CPF válido (11 dígitos).');
      return;
    }
    const dupTrainer = findBySameCPF(existingTrainers, cpf, trainer.id);
    if (dupTrainer) {
      setCpfError(
        `Este CPF já está cadastrado para o treinador ${dupTrainer.name}.`
      );
      return;
    }
    setCpfError(null);
    onSave({
      name: name.trim(),
      username: username.trim().toLowerCase() || trainer.username,
      cpf: formatCPF(cpf),
      birthDate: birthDate || undefined,
      address: address.trim() || undefined,
      specialty: specialty.trim() || 'Personal Trainer',
      cref: cref.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-3">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-neutral-950 border border-orange-500/50 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-black">
          <div className="flex items-center gap-2">
            <Pencil className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-black text-white">Editar Dados do Treinador</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs font-bold text-neutral-300">Nome do Treinador</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold text-neutral-300">
                CPF <span className="text-orange-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                value={cpf}
                onChange={(e) => {
                  setCpf(formatCPF(e.target.value));
                  setCpfError(null);
                }}
                placeholder="000.000.000-00"
                maxLength={14}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
              />
              {cpfError && <p className="text-[10px] text-orange-400 mt-0.5">{cpfError}</p>}
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-300">Data de Nascimento</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <AddressWithCepField
            address={address}
            onChangeAddress={setAddress}
            addressLabel="Endereço (Rua, Nº, Bairro, Cidade/UF)"
          />

          <div>
            <label className="text-xs font-bold text-neutral-300">Usuário (Login)</label>
            <input
              type="text"
              autoCapitalize="none"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold text-neutral-300">Especialidade</label>
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-300">CREF</label>
              <input
                type="text"
                value={cref}
                onChange={(e) => setCref(e.target.value)}
                placeholder="Opcional"
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-neutral-800 bg-black flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-neutral-900 text-neutral-300 text-xs font-bold"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            Salvar Alterações
          </button>
        </div>
      </form>
    </div>
  );
};
