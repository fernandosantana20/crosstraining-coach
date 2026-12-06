import React, { useState } from 'react';
import { KeyRound, X, Check } from 'lucide-react';

interface ResetPasswordModalProps {
  userName: string;
  username: string;
  roleLabel: string;
  onConfirm: (newPassword: string, forceChange: boolean) => void;
  onClose: () => void;
}

export const ResetPasswordModal: React.FC<ResetPasswordModalProps> = ({
  userName,
  username,
  roleLabel,
  onConfirm,
  onClose,
}) => {
  const [newPass, setNewPass] = useState('123456');
  const [forceChange, setForceChange] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.trim().length < 4) {
      setError('A senha precisa ter pelo menos 4 caracteres.');
      return;
    }
    onConfirm(newPass.trim(), forceChange);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-3">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl bg-neutral-950 border border-orange-500/50 overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-black">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-black text-white">Redefinir Senha</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full bg-neutral-900 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3.5">
          <div className="p-3 rounded-xl bg-black border border-neutral-800">
            <p className="text-[10px] font-bold uppercase text-orange-400">{roleLabel}</p>
            <p className="text-sm font-black text-white">{userName}</p>
            <p className="text-[11px] text-neutral-400">
              Usuário: <span className="font-mono text-white">{username}</span>
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-neutral-300">Nova Senha Provisória</label>
              <button
                type="button"
                onClick={() => setNewPass('123456')}
                className="text-[10px] font-bold text-orange-400 hover:underline"
              >
                Usar padrão (123456)
              </button>
            </div>
            <input
              type="text"
              required
              value={newPass}
              onChange={(e) => {
                setNewPass(e.target.value);
                setError(null);
              }}
              placeholder="Digite a nova senha"
              className="w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm font-mono font-bold text-white focus:outline-none focus:border-orange-500"
            />
            {error && <p className="text-[11px] text-orange-400 font-bold mt-1">{error}</p>}
          </div>

          <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-black border border-neutral-800 cursor-pointer">
            <input
              type="checkbox"
              checked={forceChange}
              onChange={(e) => setForceChange(e.target.checked)}
              className="mt-0.5 accent-orange-500"
            />
            <span className="text-xs text-neutral-300 leading-snug">
              Exigir que <strong className="text-white">{userName}</strong> crie uma nova senha pessoal no próximo login.
            </span>
          </label>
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
            Salvar Senha
          </button>
        </div>
      </form>
    </div>
  );
};
