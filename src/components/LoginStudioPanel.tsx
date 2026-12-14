import React, { useMemo, useRef, useState } from 'react';
import {
  Layout,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Sliders,
  Type,
  Sparkles,
  MessageCircle,
  Check,
} from 'lucide-react';
import {
  AppThemeConfig,
  LoginFieldConfig,
  LoginMaskType,
  LoginScreenConfig,
} from '../types';
import {
  DEFAULT_LOGIN_CONFIG,
  LOGIN_MASK_OPTIONS,
  mergeLoginConfig,
} from '../utils/inputMasks';
import { LoginScreen } from './LoginScreen';

interface LoginStudioPanelProps {
  theme: AppThemeConfig;
  gymName: string;
  onUpdateTheme: (patch: Partial<AppThemeConfig>) => void;
}

type StudioTab = 'layout' | 'fields' | 'brand' | 'button';

export const LoginStudioPanel: React.FC<LoginStudioPanelProps> = ({
  theme,
  gymName,
  onUpdateTheme,
}) => {
  const cfg = useMemo(() => mergeLoginConfig(theme.loginConfig), [theme.loginConfig]);
  const [studioTab, setStudioTab] = useState<StudioTab>('layout');
  const [showPreview, setShowPreview] = useState(true);
  const [savedToast, setSavedToast] = useState(false);
  const bgFileRef = useRef<HTMLInputElement | null>(null);

  const patchLogin = (patch: Partial<LoginScreenConfig>) => {
    const next: LoginScreenConfig = { ...cfg, ...patch };
    onUpdateTheme({ loginConfig: next });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1500);
  };

  const updateField = (fieldId: string, patch: Partial<LoginFieldConfig>) => {
    const nextFields = cfg.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f));
    patchLogin({ fields: nextFields });
  };

  const moveField = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= cfg.fields.length) return;
    const nextFields = [...cfg.fields];
    const [item] = nextFields.splice(index, 1);
    nextFields.splice(target, 0, item);
    patchLogin({ fields: nextFields });
  };

  const deleteField = (fieldId: string) => {
    const nextFields = cfg.fields.filter((f) => f.id !== fieldId);
    patchLogin({ fields: nextFields });
  };

  const addCustomField = () => {
    const newField: LoginFieldConfig = {
      id: `custom-${Date.now()}`,
      role: 'custom',
      visible: true,
      label: 'Código da Unidade',
      placeholder: 'Ex: UNI-001',
      required: false,
      showIcon: true,
      mask: 'uppercase',
    };
    patchLogin({ fields: [...cfg.fields, newField] });
  };

  const restoreCoreFields = () => {
    const hasUser = cfg.fields.some((f) => f.role === 'username');
    const hasPass = cfg.fields.some((f) => f.role === 'password');
    const next = [...cfg.fields];
    if (!hasUser) {
      next.unshift({ ...DEFAULT_LOGIN_CONFIG.fields[0] });
    }
    if (!hasPass) {
      next.push({ ...DEFAULT_LOGIN_CONFIG.fields[1] });
    }
    patchLogin({ fields: next });
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 1080;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        patchLogin({ bgType: 'image', bgImageUrl: dataUrl });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const missingCoreField =
    !cfg.fields.some((f) => f.role === 'username' && f.visible) ||
    !cfg.fields.some((f) => f.role === 'password' && f.visible);

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="p-4 rounded-2xl bg-neutral-950 border border-orange-500/40 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="text-sm font-black text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-orange-400" />
              Estúdio Manual da Tela de Login
            </h2>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Controle total de layout, fundo, textos, campos (editar/ocultar/excluir/adicionar) e máscaras em tempo real.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {savedToast && (
              <span className="px-2 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-black text-emerald-400 flex items-center gap-1">
                <Check className="w-3 h-3" /> Salvo na nuvem
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-[11px] font-bold text-neutral-200 hover:border-orange-500 flex items-center gap-1"
            >
              {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPreview ? 'Ocultar Prévia' : 'Ver Prévia'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateTheme({ loginConfig: { ...DEFAULT_LOGIN_CONFIG } })}
              className="px-2.5 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-[11px] font-bold text-neutral-400 hover:text-orange-400 flex items-center gap-1"
              title="Restaurar configuração padrão da tela de login"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Padrão
            </button>
          </div>
        </div>
      </div>

      {/* Live Interactive WYSIWYG Preview */}
      {showPreview && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-orange-400">
              Prévia Interativa Ao Vivo (digite nos campos para testar as máscaras)
            </span>
          </div>
          <LoginScreen
            theme={theme}
            gymName={gymName}
            cloudStatus="synced"
            onLogin={() => ({ ok: true })}
            isPreview
          />
        </div>
      )}

      {/* Sub-navigation */}
      <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-neutral-950 border border-neutral-800">
        {[
          { id: 'layout' as StudioTab, label: 'Layout & Fundo', icon: Layout },
          { id: 'fields' as StudioTab, label: 'Campos & Máscara', icon: Sliders },
          { id: 'brand' as StudioTab, label: 'Marca & Textos', icon: Type },
          { id: 'button' as StudioTab, label: 'Botão & Rodapé', icon: MessageCircle },
        ].map((t) => {
          const Icon = t.icon;
          const active = studioTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setStudioTab(t.id)}
              className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-[11px] font-black flex flex-col sm:flex-row items-center justify-center gap-1 transition-colors ${
                active
                  ? 'bg-orange-500 text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LAYOUT & BACKGROUND */}
      {studioTab === 'layout' && (
        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4">
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase tracking-wider text-neutral-400">
              Estilo de Layout
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'centered' as const, label: 'Card Central' },
                { id: 'glass' as const, label: 'Vidro (Glass)' },
                { id: 'fullscreen' as const, label: 'Minimalista' },
                { id: 'split' as const, label: 'Dividido (2 col)' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => patchLogin({ variant: v.id })}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border ${
                    cfg.variant === v.id
                      ? 'bg-orange-500 text-black border-orange-400'
                      : 'bg-black border-neutral-800 text-neutral-300'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-neutral-400">Alinhamento</label>
              <div className="grid grid-cols-2 gap-1.5">
                {(['center', 'left'] as const).map((al) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => patchLogin({ alignment: al })}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      cfg.alignment === al
                        ? 'bg-orange-500 text-black border-orange-400'
                        : 'bg-black border-neutral-800 text-neutral-300'
                    }`}
                  >
                    {al === 'center' ? 'Centro' : 'Esquerda'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-neutral-400">Largura do Card</label>
              <div className="grid grid-cols-3 gap-1">
                {(['sm', 'md', 'lg'] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => patchLogin({ cardMaxWidth: w })}
                    className={`py-2 rounded-xl text-xs font-bold border uppercase ${
                      cfg.cardMaxWidth === w
                        ? 'bg-orange-500 text-black border-orange-400'
                        : 'bg-black border-neutral-800 text-neutral-300'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <label className="text-[11px] font-bold text-neutral-400">Estilo dos Campos</label>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: 'filled' as const, label: 'Cheio' },
                  { id: 'outlined' as const, label: 'Borda' },
                  { id: 'underline' as const, label: 'Linha' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => patchLogin({ inputStyle: st.id })}
                    className={`py-2 rounded-xl text-[11px] font-bold border ${
                      cfg.inputStyle === st.id
                        ? 'bg-orange-500 text-black border-orange-400'
                        : 'bg-black border-neutral-800 text-neutral-300'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-neutral-400">Cantos do Card</label>
              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: 'none' as const, label: 'Reto' },
                  { id: 'md' as const, label: 'Suave' },
                  { id: 'xl' as const, label: 'Médio' },
                  { id: '3xl' as const, label: 'Redondo' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => patchLogin({ cardRadius: r.id })}
                    className={`py-1.5 rounded-lg text-[10px] font-bold border ${
                      cfg.cardRadius === r.id
                        ? 'bg-orange-500 text-black border-orange-400'
                        : 'bg-black border-neutral-800 text-neutral-300'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-neutral-400 flex justify-between">
                <span>Opacidade do Card</span>
                <span className="text-orange-400">{cfg.cardOpacity}%</span>
              </label>
              <input
                type="range"
                min={40}
                max={100}
                value={cfg.cardOpacity}
                onChange={(e) => patchLogin({ cardOpacity: Number(e.target.value) })}
                className="w-full accent-orange-500"
              />
            </div>
          </div>

          {/* Background Mode */}
          <div className="pt-3 border-t border-neutral-800 space-y-3">
            <label className="text-[11px] font-black uppercase tracking-wider text-neutral-400 block">
              Fundo da Tela de Login
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'theme' as const, label: 'Tema' },
                { id: 'solid' as const, label: 'Cor Sólida' },
                { id: 'gradient' as const, label: 'Gradiente' },
                { id: 'image' as const, label: 'Foto / Imagem' },
              ].map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => patchLogin({ bgType: bg.id })}
                  className={`py-2 rounded-xl text-[11px] font-bold border ${
                    cfg.bgType === bg.id
                      ? 'bg-orange-500 text-black border-orange-400'
                      : 'bg-black border-neutral-800 text-neutral-300'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>

            {(cfg.bgType === 'solid' || cfg.bgType === 'gradient') && (
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-black border border-neutral-800 text-xs text-neutral-300">
                  <span>Cor 1</span>
                  <input
                    type="color"
                    value={cfg.bgColor1}
                    onChange={(e) => patchLogin({ bgColor1: e.target.value })}
                    className="w-8 h-7 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
                {cfg.bgType === 'gradient' && (
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-black border border-neutral-800 text-xs text-neutral-300">
                    <span>Cor 2</span>
                    <input
                      type="color"
                      value={cfg.bgColor2}
                      onChange={(e) => patchLogin({ bgColor2: e.target.value })}
                      className="w-8 h-7 rounded cursor-pointer bg-transparent border-0"
                    />
                  </label>
                )}
              </div>
            )}

            {cfg.bgType === 'image' && (
              <div className="space-y-2.5">
                <input
                  ref={bgFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleBgUpload}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => bgFileRef.current?.click()}
                    className="px-3 py-2 rounded-xl bg-orange-500 text-black text-xs font-black flex items-center gap-1.5 shrink-0"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Subir Foto
                  </button>
                  <input
                    type="url"
                    value={cfg.bgImageUrl || ''}
                    onChange={(e) => patchLogin({ bgImageUrl: e.target.value })}
                    placeholder="Ou cole a URL da imagem de fundo..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[10px] text-neutral-400">
                      <span>Escurecimento (Overlay)</span>
                      <span className="text-orange-400">{cfg.bgOverlayOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={90}
                      value={cfg.bgOverlayOpacity}
                      onChange={(e) => patchLogin({ bgOverlayOpacity: Number(e.target.value) })}
                      className="w-full accent-orange-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-neutral-400">
                      <span>Desfoque (Blur)</span>
                      <span className="text-orange-400">{cfg.bgBlurPx}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      value={cfg.bgBlurPx}
                      onChange={(e) => patchLogin({ bgBlurPx: Number(e.target.value) })}
                      className="w-full accent-orange-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FIELDS & MASKS (ADD / DELETE / REORDER / MASK) */}
      {studioTab === 'fields' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-black text-white">
              Campos do Formulário ({cfg.fields.length})
            </span>
            <div className="flex items-center gap-1.5">
              {missingCoreField && (
                <button
                  type="button"
                  onClick={restoreCoreFields}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-[11px] font-bold text-amber-300"
                >
                  Restaurar Usuário/Senha
                </button>
              )}
              <button
                type="button"
                onClick={addCustomField}
                className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar Campo
              </button>
            </div>
          </div>

          {missingCoreField && (
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200">
              Atenção: ocultar ou excluir Usuário ou Senha impede o login padrão até você restaurá-lo.
            </div>
          )}

          {cfg.fields.map((field, idx) => (
            <div
              key={field.id}
              className={`p-3.5 rounded-2xl border space-y-3 ${
                field.visible
                  ? 'bg-neutral-950 border-neutral-800'
                  : 'bg-neutral-950/50 border-neutral-800/50 opacity-65'
              }`}
            >
              {/* Field top bar */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded-md bg-orange-500/15 text-orange-400 text-[10px] font-black uppercase">
                    {field.role === 'username'
                      ? 'Login / CPF'
                      : field.role === 'password'
                        ? 'Senha'
                        : 'Personalizado'}
                  </span>
                  <span className="text-xs font-bold text-white truncate">
                    {field.label || '(sem rótulo)'}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveField(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg bg-black border border-neutral-800 text-neutral-400 hover:text-white disabled:opacity-30"
                    title="Mover para cima"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveField(idx, 1)}
                    disabled={idx === cfg.fields.length - 1}
                    className="p-1.5 rounded-lg bg-black border border-neutral-800 text-neutral-400 hover:text-white disabled:opacity-30"
                    title="Mover para baixo"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField(field.id, { visible: !field.visible })}
                    className={`p-1.5 rounded-lg border ${
                      field.visible
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                        : 'bg-black border-neutral-800 text-neutral-500'
                    }`}
                    title={field.visible ? 'Ocultar campo' : 'Mostrar campo'}
                  >
                    {field.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteField(field.id)}
                    className="p-1.5 rounded-lg bg-black border border-neutral-800 text-neutral-400 hover:text-red-400 hover:border-red-500/40"
                    title="Excluir campo"
                    aria-label={`Excluir campo ${field.label}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Label & Placeholder */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">Rótulo (Label)</label>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => updateField(field.id, { label: e.target.value })}
                    placeholder="Deixe vazio para ocultar rótulo"
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">Placeholder</label>
                  <input
                    type="text"
                    value={field.placeholder}
                    onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Mask & MaxLength */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-neutral-400">
                    Máscara de Digitação
                  </label>
                  <select
                    value={field.mask}
                    onChange={(e) =>
                      updateField(field.id, { mask: e.target.value as LoginMaskType })
                    }
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  >
                    {LOGIN_MASK_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label} ({opt.example})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">Máx. caracteres</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={field.maxLength ?? ''}
                    onChange={(e) =>
                      updateField(field.id, {
                        maxLength: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="Livre"
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {field.mask === 'custom' && (
                <div>
                  <label className="text-[10px] font-bold text-orange-400">
                    Padrão da Máscara Personalizada (0 = número, A = letra, * = qualquer)
                  </label>
                  <input
                    type="text"
                    value={field.customMaskPattern || ''}
                    onChange={(e) => updateField(field.id, { customMaskPattern: e.target.value })}
                    placeholder="Ex: AAA-0000 ou 000.000-00"
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-xl bg-black border border-orange-500/40 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              )}

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-1.5 text-[11px] text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) => updateField(field.id, { required: e.target.checked })}
                    className="w-3.5 h-3.5 accent-orange-500"
                  />
                  Obrigatório
                </label>
                <label className="inline-flex items-center gap-1.5 text-[11px] text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={field.showIcon}
                    onChange={(e) => updateField(field.id, { showIcon: e.target.checked })}
                    className="w-3.5 h-3.5 accent-orange-500"
                  />
                  Mostrar ícone
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: BRAND & TEXTS */}
      {studioTab === 'brand' && (
        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { key: 'showLogo' as const, label: 'Mostrar Logo' },
              { key: 'showAppName' as const, label: 'Nome do App' },
              { key: 'showGymName' as const, label: 'Nome da Academia' },
              { key: 'showCloudBadge' as const, label: 'Selo Nuvem' },
              { key: 'showInstallButton' as const, label: 'Botão Instalar App' },
              { key: 'showCardTitle' as const, label: 'Título do Card' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-black border border-neutral-800 text-xs text-neutral-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(cfg[item.key])}
                  onChange={(e) => patchLogin({ [item.key]: e.target.checked })}
                  className="w-3.5 h-3.5 accent-orange-500"
                />
                {item.label}
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-neutral-400">Tamanho da Logo</label>
              <div className="grid grid-cols-3 gap-1">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => patchLogin({ logoSize: sz })}
                    className={`py-1.5 rounded-lg text-xs font-bold border uppercase ${
                      cfg.logoSize === sz
                        ? 'bg-orange-500 text-black border-orange-400'
                        : 'bg-black border-neutral-800 text-neutral-300'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-neutral-400">Formato da Logo</label>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: 'rounded' as const, label: 'Suave' },
                  { id: 'circle' as const, label: 'Círculo' },
                  { id: 'square' as const, label: 'Reto' },
                ].map((sh) => (
                  <button
                    key={sh.id}
                    type="button"
                    onClick={() => patchLogin({ logoShape: sh.id })}
                    className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                      cfg.logoShape === sh.id
                        ? 'bg-orange-500 text-black border-orange-400'
                        : 'bg-black border-neutral-800 text-neutral-300'
                    }`}
                  >
                    {sh.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-neutral-400">Título do Card de Login</label>
            <input
              type="text"
              value={cfg.cardTitle}
              onChange={(e) => patchLogin({ cardTitle: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-neutral-400">Subtítulo do Card</label>
              <label className="inline-flex items-center gap-1 text-[10px] text-neutral-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.showCardSubtitle}
                  onChange={(e) => patchLogin({ showCardSubtitle: e.target.checked })}
                  className="w-3 h-3 accent-orange-500"
                />
                Exibir
              </label>
            </div>
            <input
              type="text"
              value={cfg.cardSubtitle}
              onChange={(e) => patchLogin({ cardSubtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>
      )}

      {/* TAB 4: SUBMIT BUTTON & FOOTER */}
      {studioTab === 'button' && (
        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-neutral-400">Texto do Botão Principal</label>
              <input
                type="text"
                value={cfg.submitText}
                onChange={(e) => patchLogin({ submitText: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-neutral-400">Formato do Botão</label>
              <div className="mt-1 grid grid-cols-4 gap-1">
                {[
                  { id: 'md' as const, label: 'Médio' },
                  { id: 'xl' as const, label: 'Suave' },
                  { id: '2xl' as const, label: 'Redondo' },
                  { id: 'full' as const, label: 'Pílula' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => patchLogin({ submitRadius: r.id })}
                    className={`py-2 rounded-lg text-[10px] font-bold border ${
                      cfg.submitRadius === r.id
                        ? 'bg-orange-500 text-black border-orange-400'
                        : 'bg-black border-neutral-800 text-neutral-300'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center justify-between p-2.5 rounded-xl bg-black border border-neutral-800 text-xs text-neutral-300">
              <span>Cor do Botão</span>
              <div className="flex items-center gap-1.5">
                {cfg.submitBgColor && (
                  <button
                    type="button"
                    onClick={() => patchLogin({ submitBgColor: undefined })}
                    className="text-[10px] text-neutral-500 hover:text-white"
                  >
                    Auto
                  </button>
                )}
                <input
                  type="color"
                  value={cfg.submitBgColor || theme.accentColor || '#FF6B00'}
                  onChange={(e) => patchLogin({ submitBgColor: e.target.value })}
                  className="w-7 h-6 rounded cursor-pointer bg-transparent border-0"
                />
              </div>
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-xl bg-black border border-neutral-800 text-xs text-neutral-300">
              <span>Cor do Texto</span>
              <div className="flex items-center gap-1.5">
                {cfg.submitTextColor && (
                  <button
                    type="button"
                    onClick={() => patchLogin({ submitTextColor: undefined })}
                    className="text-[10px] text-neutral-500 hover:text-white"
                  >
                    Auto
                  </button>
                )}
                <input
                  type="color"
                  value={cfg.submitTextColor || '#000000'}
                  onChange={(e) => patchLogin({ submitTextColor: e.target.value })}
                  className="w-7 h-6 rounded cursor-pointer bg-transparent border-0"
                />
              </div>
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.submitShowArrow}
              onChange={(e) => patchLogin({ submitShowArrow: e.target.checked })}
              className="w-3.5 h-3.5 accent-orange-500"
            />
            Mostrar seta no botão principal
          </label>

          <div className="pt-2 border-t border-neutral-800 space-y-2">
            <div>
              <label className="text-[11px] font-bold text-neutral-400">
                WhatsApp de Suporte na Tela de Login (opcional — deixe vazio para ocultar)
              </label>
              <input
                type="tel"
                value={cfg.whatsappSupportPhone || ''}
                onChange={(e) => patchLogin({ whatsappSupportPhone: e.target.value })}
                placeholder="Ex: 11999998888"
                className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-neutral-400">Texto de Rodapé</label>
                <label className="inline-flex items-center gap-1 text-[10px] text-neutral-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.showFooterText}
                    onChange={(e) => patchLogin({ showFooterText: e.target.checked })}
                    className="w-3 h-3 accent-orange-500"
                  />
                  Exibir rodapé
                </label>
              </div>
              <textarea
                rows={2}
                value={cfg.footerText}
                onChange={(e) => patchLogin({ footerText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
