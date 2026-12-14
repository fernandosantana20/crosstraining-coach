import { LoginFieldConfig, LoginMaskType, LoginScreenConfig } from '../types';

export const DEFAULT_LOGIN_FIELDS: LoginFieldConfig[] = [
  {
    id: 'username',
    role: 'username',
    visible: true,
    label: 'Usuário',
    placeholder: 'Digite seu usuário',
    required: true,
    showIcon: true,
    mask: 'lowercase',
  },
  {
    id: 'password',
    role: 'password',
    visible: true,
    label: 'Senha',
    placeholder: 'Digite sua senha',
    required: true,
    showIcon: true,
    mask: 'none',
  },
];

export const DEFAULT_LOGIN_CONFIG: LoginScreenConfig = {
  variant: 'centered',
  alignment: 'center',
  cardMaxWidth: 'sm',
  cardRadius: '3xl',
  cardOpacity: 100,
  inputStyle: 'filled',
  showInstallButton: true,
  showCloudBadge: true,
  bgType: 'theme',
  bgColor1: '#000000',
  bgColor2: '#1a0a00',
  bgOverlayOpacity: 60,
  bgBlurPx: 0,
  showLogo: true,
  logoSize: 'md',
  logoShape: 'rounded',
  showAppName: true,
  showGymName: true,
  showCardTitle: true,
  cardTitle: 'Entrar na sua conta',
  showCardSubtitle: true,
  cardSubtitle: 'Acesso individual para Alunos, Treinadores e Gestão',
  showFooterText: true,
  footerText:
    'É aluno? Peça seu usuário e senha ou o QR Code de acesso diretamente ao seu treinador na academia.',
  whatsappSupportPhone: '',
  submitText: 'Entrar',
  submitShowArrow: true,
  submitRadius: '2xl',
  fields: DEFAULT_LOGIN_FIELDS,
};

export function mergeLoginConfig(partial?: Partial<LoginScreenConfig>): LoginScreenConfig {
  if (!partial) return { ...DEFAULT_LOGIN_CONFIG, fields: DEFAULT_LOGIN_FIELDS.map((f) => ({ ...f })) };
  return {
    ...DEFAULT_LOGIN_CONFIG,
    ...partial,
    fields:
      Array.isArray(partial.fields) && partial.fields.length > 0
        ? partial.fields.map((f) => ({ ...f }))
        : DEFAULT_LOGIN_FIELDS.map((f) => ({ ...f })),
  };
}

/**
 * Applies a built-in or custom pattern mask to user input.
 * Custom pattern tokens:
 *   0 = digit (0-9)
 *   A = letter (A-Z / a-z)
 *   * = alphanumeric
 *   any other char = literal separator (e.g. '.', '-', '/', '(', ')')
 */
export function applyInputMask(
  rawValue: string,
  mask: LoginMaskType,
  customPattern?: string
): string {
  switch (mask) {
    case 'none':
      return rawValue;
    case 'lowercase':
      return rawValue.toLowerCase();
    case 'uppercase':
      return rawValue.toUpperCase();
    case 'email':
      return rawValue.replace(/\s+/g, '').toLowerCase();
    case 'numbers':
      return rawValue.replace(/\D/g, '');
    case 'cpf': {
      const d = rawValue.replace(/\D/g, '').slice(0, 11);
      if (d.length <= 3) return d;
      if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
      if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
      return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
    }
    case 'phone': {
      const d = rawValue.replace(/\D/g, '').slice(0, 11);
      if (d.length === 0) return '';
      if (d.length <= 2) return `(${d}`;
      if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
      return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    }
    case 'custom': {
      const pattern = (customPattern || '').trim();
      if (!pattern) return rawValue;
      const clean = rawValue.replace(/[^a-zA-Z0-9]/g, '');
      let out = '';
      let ci = 0;
      for (let pi = 0; pi < pattern.length && ci < clean.length; pi++) {
        const token = pattern[pi];
        if (token === '0') {
          while (ci < clean.length && !/\d/.test(clean[ci])) ci++;
          if (ci < clean.length) {
            out += clean[ci];
            ci++;
          }
        } else if (token === 'A') {
          while (ci < clean.length && !/[a-zA-Z]/.test(clean[ci])) ci++;
          if (ci < clean.length) {
            out += clean[ci].toUpperCase();
            ci++;
          }
        } else if (token === '*') {
          out += clean[ci];
          ci++;
        } else {
          out += token;
        }
      }
      return out;
    }
    default:
      return rawValue;
  }
}

export const LOGIN_MASK_OPTIONS: { id: LoginMaskType; label: string; example: string }[] = [
  { id: 'none', label: 'Sem máscara (livre)', example: 'Qualquer texto' },
  { id: 'lowercase', label: 'Minúsculas (usuário)', example: 'joaosilva' },
  { id: 'uppercase', label: 'MAIÚSCULAS', example: 'ALUNO01' },
  { id: 'cpf', label: 'CPF', example: '000.000.000-00' },
  { id: 'phone', label: 'Telefone / WhatsApp', example: '(11) 99999-9999' },
  { id: 'numbers', label: 'Somente números (PIN / Matrícula)', example: '123456' },
  { id: 'email', label: 'E-mail (sem espaços)', example: 'aluno@email.com' },
  { id: 'custom', label: 'Máscara Personalizada', example: 'Ex: AAA-0000' },
];
