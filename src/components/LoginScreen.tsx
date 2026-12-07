import React, { useState } from 'react';
import { Dumbbell, Lock, User, Eye, EyeOff, ArrowRight, Cloud } from 'lucide-react';
import { AppThemeConfig } from '../types';
import { CloudStatus } from '../store/useAppStore';
import { InstallPwaButton } from './InstallPwaButton';

interface LoginScreenProps {
  theme: AppThemeConfig;
  gymName: string;
  cloudStatus: CloudStatus;
  onLogin: (username: string, password: string) => { ok: boolean; error?: string };
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  gymName,
  cloudStatus,
  onLogin,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onLogin(username, password);
    if (!res.ok) {
      setError(res.error || 'Credenciais inválidas.');
    } else {
      setError(null);
    }
  };

  return (
    <div className="min-h-screen bg-app-root text-white flex items-center justify-center p-4 relative">
      <div className="fixed top-4 right-4 z-30">
        <InstallPwaButton appName={theme.appName} />
      </div>
      <div className="w-full max-w-sm space-y-6">
        {/* Brand Hero */}
        <div className="text-center space-y-3">
          <div className="w-20 h-20 rounded-3xl bg-orange-500 mx-auto flex items-center justify-center shadow-2xl overflow-hidden border-2 border-orange-400">
            {theme.appLogoUrl ? (
              <img
                src={theme.appLogoUrl}
                alt={theme.appName}
                className="w-full h-full object-cover"
              />
            ) : (
              <Dumbbell className="w-10 h-10 text-black stroke-[2.5]" />
            )}
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white">
              {theme.appName}
            </h1>
            <p className="text-xs text-neutral-400 mt-0.5 flex items-center justify-center gap-1.5">
              <span>{gymName}</span>
              {cloudStatus === 'synced' && (
                <span className="inline-flex items-center gap-0.5 text-orange-400 font-bold">
                  • <Cloud className="w-3 h-3" /> Nuvem
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Login Card */}
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-4 shadow-2xl"
        >
          <div className="text-center">
            <h2 className="text-sm font-black text-white">Entrar na sua conta</h2>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Acesso individual para Alunos, Treinadores e Gestão
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-bold text-neutral-400 block mb-1">
                Usuário
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoCapitalize="none"
                  autoCorrect="off"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError(null);
                  }}
                  placeholder="Digite seu usuário"
                  className="w-full pl-10 pr-3 py-3 rounded-2xl bg-black border border-neutral-800 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-neutral-400 block mb-1">
                Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Digite sua senha"
                  className="w-full pl-10 pr-10 py-3 rounded-2xl bg-black border border-neutral-800 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                  aria-label="Mostrar senha"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/50 text-xs font-bold text-orange-400 text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-400 active:scale-[0.99] text-black font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            Entrar
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
        </form>

        <p className="text-center text-[11px] text-neutral-500 leading-relaxed px-2">
          É aluno? Peça seu usuário e senha ou o <strong>QR Code de acesso</strong> diretamente ao seu treinador na academia.
        </p>
      </div>
    </div>
  );
};
