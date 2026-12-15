import React, { useState } from 'react';
import { AlertTriangle, Eye, EyeOff, Lock, Trash2, X } from 'lucide-react';

interface ConfirmDeleteUserModalProps {
  targetName: string;
  targetUsername?: string;
  targetRoleLabel: 'Aluno' | 'Treinador' | 'Gestor';
  operatorName: string;
  operatorRoleLabel: string;
  onVerifyPassword: (password: string) => boolean;
  onConfirm: (reason?: string) => void;
  onClose: () => void;
}

export const ConfirmDeleteUserModal: React.FC<ConfirmDeleteUserModalProps> = ({
  targetName,
  targetUsername,
  targetRoleLabel,
  operatorName,
  operatorRoleLabel,
  onVerifyPassword,
  onConfirm,
  onClose,
}) => {
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Digite sua senha para confirmar a exclusão.');
      return;
    }
    if (!onVerifyPassword(password)) {
      setError('Senha incorreta. Informe a senha da conta que está logada.');
      return;
    }
    setError(null);
    onConfirm(reason.trim() || undefined);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-3">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-neutral-950 border border-red-500/50 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-red-500/10">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <h3 className="text-sm font-black text-white">
              Confirmar Exclusão de {targetRoleLabel}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white"
            aria-label="Cancelar exclusão"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3.5">
          <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-1">
            <p className="text-xs font-bold text-white leading-snug">
              Tem certeza que deseja excluir{' '}
              <span className="text-red-300 font-black">{targetName}</span>
              {targetUsername ? ` (@${targetUsername})` : ''}?
            </p>
            <p className="text-[11px] text-neutral-300 leading-snug">
              Esta ação não pode ser desfeita e será registrada no{' '}
              <strong className="text-white">Relatório de Auditoria</strong> com seu nome,
              perfil, data e horário.
            </p>
          </div>

          <div>
            <label className="text-[11px] font-bold text-neutral-300 block mb-1">
              Motivo da exclusão (opcional — vai para o relatório)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: Cancelou matrícula, cadastro duplicado..."
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-neutral-300 block mb-1">
              Digite SUA senha ({operatorRoleLabel}: {operatorName}) para confirmar *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                autoFocus
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Sua senha atual"
                className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-black border border-neutral-800 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-red-500"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                aria-label="Mostrar senha"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-[11px] font-bold text-red-300 text-center">
              {error}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-neutral-800 bg-black flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-200 text-xs font-bold"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Confirmar Exclusão
          </button>
        </div>
      </form>
    </div>
  );
};
