import React, { useMemo, useState } from 'react';
import {
  Dumbbell,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Cloud,
  Hash,
  MessageCircle,
} from 'lucide-react';
import { AppThemeConfig, LoginFieldConfig } from '../types';
import { CloudStatus } from '../store/useAppStore';
import { InstallPwaButton } from './InstallPwaButton';
import { applyInputMask, mergeLoginConfig } from '../utils/inputMasks';

interface LoginScreenProps {
  theme: AppThemeConfig;
  gymName: string;
  cloudStatus: CloudStatus;
  onLogin: (username: string, password: string) => { ok: boolean; error?: string };
  /** When rendered inside the Developer Login Studio live preview */
  isPreview?: boolean;
}

const MAX_WIDTH_CLASS = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
};

const CARD_RADIUS_CLASS = {
  none: 'rounded-none',
  md: 'rounded-xl',
  xl: 'rounded-2xl',
  '3xl': 'rounded-3xl',
};

const LOGO_SIZE_CLASS = {
  sm: 'w-14 h-14',
  md: 'w-20 h-20',
  lg: 'w-24 h-24',
};

const LOGO_SHAPE_CLASS = {
  rounded: 'rounded-3xl',
  circle: 'rounded-full',
  square: 'rounded-lg',
};

const SUBMIT_RADIUS_CLASS = {
  md: 'rounded-xl',
  xl: 'rounded-2xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
};

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  gymName,
  cloudStatus,
  onLogin,
  isPreview = false,
}) => {
  const cfg = useMemo(() => mergeLoginConfig(theme.loginConfig), [theme.loginConfig]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [showPassMap, setShowPassMap] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);

  const visibleFields = useMemo(
    () => cfg.fields.filter((f) => f.visible),
    [cfg.fields]
  );

  const handleFieldChange = (field: LoginFieldConfig, raw: string) => {
    let masked = applyInputMask(raw, field.mask, field.customMaskPattern);
    if (field.maxLength && field.maxLength > 0) {
      masked = masked.slice(0, field.maxLength);
    }
    setValues((prev) => ({ ...prev, [field.id]: masked }));
    setError(null);
    setPreviewNotice(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userField = visibleFields.find((f) => f.role === 'username');
    const passField = visibleFields.find((f) => f.role === 'password');
    const uVal = userField ? values[userField.id] || '' : '';
    const pVal = passField ? values[passField.id] || '' : '';

    if (isPreview) {
      setPreviewNotice(
        `Prévia OK! Usuário: "${uVal || '(vazio)'}" • Campos ativos: ${visibleFields.length}`
      );
      return;
    }

    const res = onLogin(uVal, pVal);
    if (!res.ok) {
      setError(res.error || 'Credenciais inválidas.');
    } else {
      setError(null);
    }
  };

  // Background styles
  const containerBgStyle: React.CSSProperties = {};
  if (cfg.bgType === 'solid') {
    containerBgStyle.backgroundColor = cfg.bgColor1 || '#000000';
  } else if (cfg.bgType === 'gradient') {
    containerBgStyle.backgroundImage = `linear-gradient(145deg, ${cfg.bgColor1 || '#000000'} 0%, ${cfg.bgColor2 || '#1a0a00'} 100%)`;
  }

  const cardBgAlpha = Math.max(0.35, Math.min(1, (cfg.cardOpacity ?? 100) / 100));
  const cardStyle: React.CSSProperties =
    cfg.variant === 'fullscreen'
      ? { backgroundColor: 'transparent', borderColor: 'transparent' }
      : cfg.variant === 'glass'
        ? {
            backgroundColor: `rgba(10, 10, 10, ${Math.min(0.65, cardBgAlpha)})`,
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
          }
        : {
            backgroundColor: `rgba(10, 10, 10, ${cardBgAlpha})`,
          };

  const alignText = cfg.alignment === 'left' ? 'text-left' : 'text-center';
  const alignFlex = cfg.alignment === 'left' ? 'justify-start' : 'justify-center';
  const logoMargin = cfg.alignment === 'left' ? 'mr-auto' : 'mx-auto';

  const getInputClasses = (hasIcon: boolean, hasRightToggle: boolean) => {
    const padL = hasIcon ? 'pl-10' : 'pl-3.5';
    const padR = hasRightToggle ? 'pr-10' : 'pr-3.5';
    if (cfg.inputStyle === 'underline') {
      return `w-full ${padL} ${padR} py-3 bg-transparent border-b-2 border-neutral-700 rounded-none text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500`;
    }
    if (cfg.inputStyle === 'outlined') {
      return `w-full ${padL} ${padR} py-3 rounded-2xl bg-transparent border-2 border-neutral-700 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500`;
    }
    return `w-full ${padL} ${padR} py-3 rounded-2xl bg-black/90 border border-neutral-800 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-orange-500`;
  };

  const whatsappDigits = (cfg.whatsappSupportPhone || '').replace(/\D/g, '');
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits.startsWith('55') ? whatsappDigits : `55${whatsappDigits}`}?text=${encodeURIComponent(
        `Olá! Preciso de ajuda para acessar o app ${theme.appName}.`
      )}`
    : null;

  const isSplit = cfg.variant === 'split';

  const heroBlock = (
    <div className={`${alignText} space-y-3`}>
      {cfg.showLogo && (
        <div
          className={`${LOGO_SIZE_CLASS[cfg.logoSize]} ${LOGO_SHAPE_CLASS[cfg.logoShape]} bg-orange-500 ${logoMargin} flex items-center justify-center shadow-2xl overflow-hidden border-2 border-orange-400`}
        >
          {theme.appLogoUrl ? (
            <img
              src={theme.appLogoUrl}
              alt={theme.appName}
              className="w-full h-full object-cover"
            />
          ) : (
            <Dumbbell className="w-1/2 h-1/2 text-black stroke-[2.5]" />
          )}
        </div>
      )}
      {(cfg.showAppName || cfg.showGymName || cfg.showCloudBadge) && (
        <div>
          {cfg.showAppName && (
            <h1 className="text-2xl font-black tracking-tight text-white">
              {theme.appName}
            </h1>
          )}
          {(cfg.showGymName || cfg.showCloudBadge) && (
            <p className={`text-xs text-neutral-400 mt-0.5 flex items-center ${alignFlex} gap-1.5 flex-wrap`}>
              {cfg.showGymName && <span>{gymName}</span>}
              {cfg.showCloudBadge && cloudStatus === 'synced' && (
                <span className="inline-flex items-center gap-0.5 text-orange-400 font-bold">
                  {cfg.showGymName ? '• ' : ''}
                  <Cloud className="w-3 h-3" /> Nuvem
                </span>
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div
      style={containerBgStyle}
      className={`${
        isPreview
          ? 'min-h-[540px] rounded-3xl overflow-hidden border border-neutral-800 p-4'
          : 'min-h-[100dvh] px-4 pt-safe pb-safe'
      } ${cfg.bgType === 'theme' ? 'bg-app-root' : ''} text-white flex items-center justify-center relative`}
    >
      {/* Background image + blur + dark overlay */}
      {cfg.bgType === 'image' && cfg.bgImageUrl && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center pointer-events-none"
            style={{
              backgroundImage: `url(${cfg.bgImageUrl})`,
              filter: cfg.bgBlurPx > 0 ? `blur(${cfg.bgBlurPx}px)` : undefined,
              transform: cfg.bgBlurPx > 0 ? 'scale(1.06)' : undefined,
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: `rgba(0,0,0,${(cfg.bgOverlayOpacity ?? 60) / 100})` }}
          />
        </>
      )}

      {cfg.showInstallButton && (
        <div className={`${isPreview ? 'absolute top-3' : 'fixed top-safe'} right-4 z-30`}>
          <InstallPwaButton appName={theme.appName} />
        </div>
      )}

      <div
        className={`relative z-10 w-full ${
          isSplit ? 'max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-6 items-center' : `${MAX_WIDTH_CLASS[cfg.cardMaxWidth]} space-y-6`
        }`}
      >
        {/* Brand Hero */}
        {heroBlock}

        {/* Login Card + Footer */}
        <div className="space-y-4">
          <form
            onSubmit={handleSubmit}
            style={cardStyle}
            className={`${cfg.variant === 'fullscreen' ? 'p-2' : 'p-5 border border-neutral-800 shadow-2xl'} ${CARD_RADIUS_CLASS[cfg.cardRadius]} space-y-4`}
          >
            {(cfg.showCardTitle || cfg.showCardSubtitle) && (
              <div className={alignText}>
                {cfg.showCardTitle && (
                  <h2 className="text-sm font-black text-white">{cfg.cardTitle}</h2>
                )}
                {cfg.showCardSubtitle && (
                  <p className="text-[11px] text-neutral-400 mt-0.5">{cfg.cardSubtitle}</p>
                )}
              </div>
            )}

            <div className="space-y-3">
              {visibleFields.map((field) => {
                const isPassword = field.role === 'password';
                const showPass = Boolean(showPassMap[field.id]);
                const val = values[field.id] || '';
                const inputType = isPassword
                  ? showPass
                    ? 'text'
                    : 'password'
                  : field.mask === 'email'
                    ? 'email'
                    : field.mask === 'phone'
                      ? 'tel'
                      : 'text';
                const inputMode =
                  field.mask === 'cpf' || field.mask === 'phone' || field.mask === 'numbers'
                    ? 'numeric'
                    : field.mask === 'email'
                      ? 'email'
                      : undefined;

                return (
                  <div key={field.id}>
                    {field.label && (
                      <label className="text-[11px] font-bold text-neutral-400 block mb-1">
                        {field.label}
                        {field.required && <span className="text-orange-500 ml-0.5">*</span>}
                      </label>
                    )}
                    <div className="relative">
                      {field.showIcon && (
                        <span className="text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                          {field.role === 'username' ? (
                            <User className="w-4 h-4" />
                          ) : field.role === 'password' ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            <Hash className="w-4 h-4" />
                          )}
                        </span>
                      )}
                      <input
                        type={inputType}
                        inputMode={inputMode}
                        autoCapitalize={field.mask === 'uppercase' ? 'characters' : 'none'}
                        autoCorrect="off"
                        required={field.required}
                        maxLength={field.maxLength}
                        value={val}
                        onChange={(e) => handleFieldChange(field, e.target.value)}
                        placeholder={field.placeholder}
                        className={getInputClasses(field.showIcon, isPassword)}
                      />
                      {isPassword && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowPassMap((prev) => ({ ...prev, [field.id]: !prev[field.id] }))
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                          aria-label="Mostrar senha"
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {visibleFields.length === 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300 text-center">
                  Todos os campos estão ocultos. Habilite ao menos Usuário e Senha no Painel Dev.
                </div>
              )}
            </div>

            {error && (
              <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/50 text-xs font-bold text-orange-400 text-center">
                {error}
              </div>
            )}

            {previewNotice && (
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-[11px] font-bold text-emerald-300 text-center">
                {previewNotice}
              </div>
            )}

            <button
              type="submit"
              style={{
                ...(cfg.submitBgColor ? { backgroundColor: cfg.submitBgColor } : {}),
                ...(cfg.submitTextColor ? { color: cfg.submitTextColor } : {}),
              }}
              className={`w-full py-3.5 ${SUBMIT_RADIUS_CLASS[cfg.submitRadius]} ${
                cfg.submitBgColor ? '' : 'bg-orange-500 hover:bg-orange-400'
              } active:scale-[0.99] ${
                cfg.submitTextColor ? '' : 'text-black'
              } font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all`}
            >
              {cfg.submitText || 'Entrar'}
              {cfg.submitShowArrow && <ArrowRight className="w-4 h-4 stroke-[3]" />}
            </button>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Precisa de ajuda? Falar no WhatsApp
              </a>
            )}
          </form>

          {cfg.showFooterText && cfg.footerText && (
            <p className={`${alignText} text-[11px] text-neutral-500 leading-relaxed px-2`}>
              {cfg.footerText}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
