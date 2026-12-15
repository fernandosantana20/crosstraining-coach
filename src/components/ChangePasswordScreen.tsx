import React, { useState } from 'react';
import { KeyRound, Eye, EyeOff, CheckCircle2, LogOut } from 'lucide-react';
import { AppThemeConfig } from '../types';

interface ChangePasswordScreenProps {
  theme: AppThemeConfig;
  displayName: string;
  onSaveNewPassword: (newPassword: string) => void;
  onLogout: () => void;
}

export const ChangePasswordScreen: React.FC<ChangePasswordScreenProps> = ({
  theme,
  displayName,
  onSaveNewPassword,
  onLogout,
}) => {
  const [pass1, setPass1] = useState('');
  const [pass2, setPass2] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const p1 = pass1.trim();
    const p2 = pass2.trim();
    if (p1.length < 4) {
      setError('A nova senha deve ter pelo menos 4 caracteres.');
      return;
    }
    if (p1 !== p2) {
      setError('As senhas digitadas não conferem.');
      return;
    }
    if (p1 === '1234' || p1 === '123456') {
      setError('Escolha uma senha pessoal diferente da senha padrão.');
      return;
    }
    onSaveNewPassword(p1);
  };

  return (
    <div className="min-h-[100dvh] bg-app-root text-white flex items-center justify-center px-4 pt-safe pb-safe">
      <div className="w-full max-w-sm space-y-5">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-3xl bg-orange-500 text-black mx-auto flex items-center justify-center shadow-xl">
            <KeyRound className="w-8 h-8 stroke-[2.5]" />
          </div>
          <h1 className="text-xl font-black text-white">Primeiro Acesso</h1>
          <p className="text-xs text-neutral-400">
            Olá, <strong className="text-orange-400">{displayName}</strong>! Para sua segurança, crie sua senha pessoal antes de acessar o {theme.appName}.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-3xl bg-neutral-950 border border-orange-500/40 space-y-4 shadow-2xl"
        >
          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-bold text-neutral-400 block mb-1">
                Nova Senha Pessoal
              </label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  required
                  value={pass1}
                  onChange={(e) => {
                    setPass1(e.target.value);
                    setError(null);
                  }}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full px-3.5 pr-10 py-3 rounded-2xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                >
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-neutral-400 block mb-1">
                Confirmar Nova Senha
              </label>
              <input
                type={show ? 'text' : 'password'}
                required
                value={pass2}
                onChange={(e) => {
                  setPass2(e.target.value);
                  setError(null);
                }}
                placeholder="Repita a nova senha"
                className="w-full px-3.5 py-3 rounded-2xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/50 text-xs font-bold text-orange-400 text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-400 text-black font-black text-sm flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
            Salvar Nova Senha e Entrar
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2 text-xs font-bold text-neutral-500 hover:text-white flex items-center justify-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            Voltar ao Login
          </button>
        </form>
      </div>
    </div>
  );
};
