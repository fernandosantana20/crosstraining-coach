import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Sliders,
  QrCode,
  Copy,
  Check,
  MessageCircle,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Save,
  Printer,
  FileText,
} from 'lucide-react';
import {
  DocumentTemplatesConfig,
  GymTenant,
  PixConfig,
  SaaSBillingCharge,
  SaaSPlanTier,
  UserProfile,
} from '../types';
import { formatBRL } from '../utils/billing';
import { generatePixPayload } from '../utils/pix';
import {
  DEFAULT_DOCUMENT_TEMPLATES,
  buildContractHtml,
  buildReceiptHtml,
  fillContractVariables,
  openPrintableHtml,
} from '../utils/documentTemplates';

interface SaaSGymBillingModalProps {
  gym: GymTenant;
  initialTab: 'config' | 'billing';
  devPixConfig: PixConfig;
  documentTemplates?: DocumentTemplatesConfig;
  appLogoUrl?: string;
  companyProfile?: UserProfile;
  currentStudentsCount?: number;
  currentTrainersCount?: number;
  onClose: () => void;
  onUpdateGym: (
    gymId: string,
    patch: Partial<
      Pick<
        GymTenant,
        | 'name'
        | 'city'
        | 'ownerUsername'
        | 'ownerPhone'
        | 'planTier'
        | 'monthlyPriceBRL'
        | 'maxStudents'
        | 'maxTrainers'
        | 'billingDay'
        | 'status'
      >
    >
  ) => void;
  onGenerateCharge: (
    gymId: string,
    custom?: { amountBRL?: number; monthLabel?: string; dueDateISO?: string }
  ) => SaaSBillingCharge | null;
  onMarkChargeStatus: (
    gymId: string,
    chargeId: string,
    status: SaaSBillingCharge['status']
  ) => void;
  onDeleteCharge: (gymId: string, chargeId: string) => void;
}

const PLAN_PRESETS: Record<
  SaaSPlanTier,
  { label: string; priceBRL: number; maxStudents: number; maxTrainers: number }
> = {
  personal: { label: 'Personal', priceBRL: 29.9, maxStudents: 35, maxTrainers: 1 },
  estudio: { label: 'Estúdio', priceBRL: 89.9, maxStudents: 100, maxTrainers: 4 },
  academia_pro: { label: 'Academia Pro', priceBRL: 149.9, maxStudents: 250, maxTrainers: 12 },
  white_label: { label: 'White-Label', priceBRL: 249.9, maxStudents: 400, maxTrainers: 20 },
};

const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function formatDateBR(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('pt-BR');
  } catch {
    return iso;
  }
}

export const SaaSGymBillingModal: React.FC<SaaSGymBillingModalProps> = ({
  gym,
  initialTab,
  devPixConfig,
  documentTemplates = DEFAULT_DOCUMENT_TEMPLATES,
  appLogoUrl,
  companyProfile,
  currentStudentsCount,
  currentTrainersCount,
  onClose,
  onUpdateGym,
  onGenerateCharge,
  onMarkChargeStatus,
  onDeleteCharge,
}) => {
  const [tab, setTab] = useState<'config' | 'billing'>(initialTab);

  // Config form state
  const [name, setName] = useState(gym.name);
  const [city, setCity] = useState(gym.city || '');
  const [ownerUsername, setOwnerUsername] = useState(gym.ownerUsername);
  const [ownerPhone, setOwnerPhone] = useState(gym.ownerPhone || '');
  const [planTier, setPlanTier] = useState<SaaSPlanTier>(gym.planTier);
  const [monthlyPrice, setMonthlyPrice] = useState(String(gym.monthlyPriceBRL));
  const [maxStudents, setMaxStudents] = useState(String(gym.maxStudents));
  const [maxTrainers, setMaxTrainers] = useState(String(gym.maxTrainers ?? 15));
  const [billingDay, setBillingDay] = useState(String(gym.billingDay ?? 10));
  const [status, setStatus] = useState<GymTenant['status']>(gym.status);
  const [savedToast, setSavedToast] = useState(false);

  // New charge form state
  const now = new Date();
  const [chargeMonth, setChargeMonth] = useState(`${MONTHS_PT[now.getMonth()]}/${now.getFullYear()}`);
  const [chargeAmount, setChargeAmount] = useState(String(gym.monthlyPriceBRL));
  const defaultDueDateStr = (() => {
    const day = Math.min(28, Math.max(1, gym.billingDay ?? 10));
    const d = new Date(now.getFullYear(), now.getMonth(), day);
    return d.toISOString().slice(0, 10);
  })();
  const [chargeDueDate, setChargeDueDate] = useState(defaultDueDateStr);

  // Selected charge for Pix QR
  const charges = gym.charges || [];
  const [selectedChargeId, setSelectedChargeId] = useState<string | null>(charges[0]?.id || null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);

  const selectedCharge = useMemo(
    () => charges.find((c) => c.id === selectedChargeId) || charges[0] || null,
    [charges, selectedChargeId]
  );

  const pixPayload = useMemo(() => {
    if (!devPixConfig.pixKey?.trim()) return '';
    const amount = selectedCharge ? selectedCharge.amountBRL : gym.monthlyPriceBRL;
    const txId = selectedCharge
      ? selectedCharge.id.replace(/[^a-zA-Z0-9]/g, '').slice(-20)
      : `SAAS${gym.id.replace(/[^a-zA-Z0-9]/g, '').slice(-12)}`;
    return generatePixPayload({
      pixKey: devPixConfig.pixKey,
      merchantName: devPixConfig.merchantName || 'CROSSTRAINING SAAS',
      merchantCity: devPixConfig.merchantCity || 'SAO PAULO',
      amountBRL: amount,
      txId,
      description: `Mensalidade ${gym.name}`.slice(0, 40),
    });
  }, [devPixConfig, selectedCharge, gym.id, gym.name, gym.monthlyPriceBRL]);

  useEffect(() => {
    let cancelled = false;
    if (!pixPayload) {
      setQrDataUrl(null);
      return;
    }
    QRCode.toDataURL(pixPayload, { width: 220, margin: 1 })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pixPayload]);

  const handlePlanPresetChange = (tier: SaaSPlanTier) => {
    setPlanTier(tier);
    const preset = PLAN_PRESETS[tier];
    setMonthlyPrice(String(preset.priceBRL));
    setMaxStudents(String(preset.maxStudents));
    setMaxTrainers(String(preset.maxTrainers));
    setChargeAmount(String(preset.priceBRL));
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Math.max(0, Number(monthlyPrice.replace(',', '.')) || 0);
    const parsedStudents = Math.max(1, parseInt(maxStudents, 10) || 50);
    const parsedTrainers = Math.max(1, parseInt(maxTrainers, 10) || 1);
    const parsedDay = Math.min(28, Math.max(1, parseInt(billingDay, 10) || 10));

    onUpdateGym(gym.id, {
      name: name.trim() || gym.name,
      city: city.trim() || undefined,
      ownerUsername: ownerUsername.trim().toLowerCase() || gym.ownerUsername,
      ownerPhone: ownerPhone.trim() || undefined,
      planTier,
      monthlyPriceBRL: parsedPrice,
      maxStudents: parsedStudents,
      maxTrainers: parsedTrainers,
      billingDay: parsedDay,
      status,
    });
    setChargeAmount(String(parsedPrice));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleCreateCharge = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Math.max(0, Number(chargeAmount.replace(',', '.')) || gym.monthlyPriceBRL);
    const dueISO = chargeDueDate ? `${chargeDueDate}T12:00:00.000Z` : undefined;
    const created = onGenerateCharge(gym.id, {
      amountBRL: parsedAmount,
      monthLabel: chargeMonth.trim() || undefined,
      dueDateISO: dueISO,
    });
    if (created) {
      setSelectedChargeId(created.id);
    }
  };

  const handleCopyPix = () => {
    if (!pixPayload) return;
    navigator.clipboard?.writeText(pixPayload).catch(() => {});
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2200);
  };

  const handleSendWhatsApp = () => {
    const amount = selectedCharge ? selectedCharge.amountBRL : gym.monthlyPriceBRL;
    const refLabel = selectedCharge ? selectedCharge.monthLabel : chargeMonth;
    const dueStr = selectedCharge
      ? formatDateBR(selectedCharge.dueDateISO)
      : `dia ${gym.billingDay ?? 10}`;
    const lines = [
      `Olá! Segue a cobrança da assinatura do sistema *${gym.name}*:`,
      `• Referência: *${refLabel}*`,
      `• Valor: *${formatBRL(amount)}*`,
      `• Vencimento: *${dueStr}*`,
      `• Plano: até ${gym.maxStudents} alunos e ${gym.maxTrainers ?? 15} treinadores`,
      '',
      pixPayload
        ? `*Pix Copia e Cola:*\n${pixPayload}`
        : `Chave Pix: ${devPixConfig.pixKey || '(solicite ao suporte)'}`,
    ];
    const cleanPhone = (ownerPhone || gym.ownerPhone || '').replace(/\D/g, '');
    const waPhone = cleanPhone
      ? cleanPhone.startsWith('55')
        ? cleanPhone
        : `55${cleanPhone}`
      : '';
    const url = `https://wa.me/${waPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePrintSaaSReceipt = () => {
    const ch = selectedCharge;
    const isPaid = ch?.status === 'pago';
    const html = buildReceiptHtml(
      {
        kind: isPaid ? 'receipt' : 'order',
        documentNumber: ch ? ch.id.slice(-8).toUpperCase() : `SAAS-${gym.id.slice(-4).toUpperCase()}`,
        issueDateBR: new Date().toLocaleDateString('pt-BR'),
        dueDateBR: ch ? formatDateBR(ch.dueDateISO) : `Dia ${gym.billingDay ?? 10}`,
        paidAtBR: ch?.paidAtISO ? formatDateBR(ch.paidAtISO) : undefined,
        statusLabel: isPaid ? 'PAGO' : ch?.status === 'atrasado' ? 'ATRASADO' : 'PENDENTE',
        isPaid,
        issuerName: documentTemplates.devCompanyName || devPixConfig.merchantName || 'CrossTraining SaaS',
        issuerDocument: documentTemplates.devDocument,
        issuerAddress: `${documentTemplates.devAddress} — ${documentTemplates.devCity}`,
        issuerLogoUrl: appLogoUrl,
        customerName: gym.name,
        customerDocument: gym.id === 'default' ? companyProfile?.cnpj : undefined,
        customerExtra: `Gestor: ${gym.ownerUsername} • Plano: até ${gym.maxStudents} alunos / ${gym.maxTrainers ?? 15} treinadores`,
        items: [
          {
            description: `Licença SaaS ${gym.planTier.toUpperCase()} — ${ch?.monthLabel || chargeMonth}`,
            qty: 1,
            unitPriceBRL: ch ? ch.amountBRL : gym.monthlyPriceBRL,
            totalBRL: ch ? ch.amountBRL : gym.monthlyPriceBRL,
          },
        ],
        totalBRL: ch ? ch.amountBRL : gym.monthlyPriceBRL,
        paymentMethod: 'PIX',
        pixCode: pixPayload || undefined,
        qrDataUrl: qrDataUrl || undefined,
      },
      documentTemplates.receiptLayout
    );
    openPrintableHtml(html);
  };

  const handlePrintSaaSContract = () => {
    const isDefault = gym.id === 'default';
    const body = fillContractVariables(documentTemplates.saasContractBody, {
      DEV_EMPRESA: documentTemplates.devCompanyName,
      DEV_DOCUMENTO: documentTemplates.devDocument,
      DEV_ENDERECO: documentTemplates.devAddress,
      DEV_CIDADE: documentTemplates.devCity,
      DEV_EMAIL: documentTemplates.devEmail,
      NOME_ACADEMIA: gym.name,
      CNPJ_ACADEMIA: isDefault ? companyProfile?.cnpj || '' : '',
      ENDERECO_ACADEMIA: isDefault ? companyProfile?.gymAddress || '' : gym.city || '',
      NOME_GESTOR: isDefault ? companyProfile?.name || gym.ownerUsername : gym.ownerUsername,
      PLANO_SAAS: gym.planTier.toUpperCase(),
      LIMITE_ALUNOS: gym.maxStudents,
      LIMITE_TREINADORES: gym.maxTrainers ?? 15,
      VALOR_MENSAL: formatBRL(gym.monthlyPriceBRL),
      DIA_VENCIMENTO: gym.billingDay ?? 10,
      DATA_HOJE: new Date().toLocaleDateString('pt-BR'),
    });
    const html = buildContractHtml({
      title: documentTemplates.saasContractTitle,
      bodyText: body,
      partyALabel: `${documentTemplates.devCompanyName} (Licenciante)`,
      partyBLabel: `${gym.name} (Licenciada)`,
      accentColor: documentTemplates.receiptLayout.accentColor,
      logoUrl: documentTemplates.receiptLayout.showLogo ? appLogoUrl : undefined,
    });
    openPrintableHtml(html);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="w-full max-w-md max-h-[85dvh] rounded-3xl bg-neutral-950 border border-neutral-800 flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-neutral-900 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
              Gestão SaaS da Academia
            </p>
            <h3 className="text-sm font-black text-white truncate">{gym.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white shrink-0"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-4 pt-3 pb-2 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-black border border-neutral-900">
            <button
              type="button"
              onClick={() => setTab('config')}
              className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors ${
                tab === 'config'
                  ? 'bg-orange-500 text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Plano & Limites
            </button>
            <button
              type="button"
              onClick={() => setTab('billing')}
              className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors ${
                tab === 'billing'
                  ? 'bg-orange-500 text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              Cobrança Pix ({charges.length})
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
          {tab === 'config' ? (
            <form onSubmit={handleSaveConfig} className="space-y-3">
              {currentStudentsCount != null && currentTrainersCount != null && (
                <div className="p-2.5 rounded-2xl bg-black border border-neutral-800 grid grid-cols-2 gap-2 text-center">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-neutral-500">Alunos Ativos</p>
                    <p className="text-xs font-black text-white mt-0.5">
                      {currentStudentsCount} / {maxStudents || gym.maxStudents}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase text-neutral-500">Treinadores Ativos</p>
                    <p className="text-xs font-black text-white mt-0.5">
                      {currentTrainersCount} / {maxTrainers || gym.maxTrainers || 15}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold text-neutral-400">Nome da Academia</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">Cidade</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="São Paulo"
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">WhatsApp do Gestor</label>
                  <input
                    type="tel"
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">Plano Base</label>
                  <select
                    value={planTier}
                    onChange={(e) => handlePlanPresetChange(e.target.value as SaaSPlanTier)}
                    className="mt-1 w-full px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
                  >
                    {(Object.keys(PLAN_PRESETS) as SaaSPlanTier[]).map((k) => (
                      <option key={k} value={k}>
                        {PLAN_PRESETS[k].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as GymTenant['status'])}
                    className="mt-1 w-full px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
                  >
                    <option value="ativa">Ativa</option>
                    <option value="trial">Trial</option>
                    <option value="standby">Stand-by</option>
                    <option value="suspensa">Suspensa</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-orange-400">Valor Mensal (R$)</label>
                  <input
                    type="number"
                    step="0.10"
                    min="0"
                    value={monthlyPrice}
                    onChange={(e) => setMonthlyPrice(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-orange-500/40 text-xs font-black text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">Dia de Vencimento</label>
                  <input
                    type="number"
                    min="1"
                    max="28"
                    value={billingDay}
                    onChange={(e) => setBillingDay(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">Limite de Alunos</label>
                  <input
                    type="number"
                    min="1"
                    value={maxStudents}
                    onChange={(e) => setMaxStudents(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-neutral-400">Limite de Treinadores</label>
                  <input
                    type="number"
                    min="1"
                    value={maxTrainers}
                    onChange={(e) => setMaxTrainers(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-neutral-400">Login do Gestor</label>
                <input
                  type="text"
                  autoCapitalize="none"
                  value={ownerUsername}
                  onChange={(e) => setOwnerUsername(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5"
              >
                {savedToast ? (
                  <>
                    <Check className="w-4 h-4" />
                    Alterações Salvas!
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Salvar Plano e Limites
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              {/* Generate New Charge */}
              <form
                onSubmit={handleCreateCharge}
                className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-2"
              >
                <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
                  Gerar Nova Mensalidade
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    value={chargeMonth}
                    onChange={(e) => setChargeMonth(e.target.value)}
                    placeholder="Mês/Ano"
                    className="px-2.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white"
                  />
                  <input
                    type="number"
                    step="0.10"
                    min="0"
                    value={chargeAmount}
                    onChange={(e) => setChargeAmount(e.target.value)}
                    placeholder="Valor R$"
                    className="px-2.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-bold text-white"
                  />
                  <input
                    type="date"
                    value={chargeDueDate}
                    onChange={(e) => setChargeDueDate(e.target.value)}
                    className="px-2 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Gerar Fatura Pix
                </button>
              </form>

              {/* Active Pix QR & WhatsApp */}
              <div className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                    Pix de Cobrança {selectedCharge ? `• ${selectedCharge.monthLabel}` : ''}
                  </p>
                  <span className="text-xs font-black text-white">
                    {formatBRL(selectedCharge ? selectedCharge.amountBRL : gym.monthlyPriceBRL)}
                  </span>
                </div>

                {!devPixConfig.pixKey?.trim() ? (
                  <p className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-xl p-2.5">
                    Configure primeiro a sua <strong>Chave Pix de Desenvolvedor</strong> no topo da aba SaaS para gerar o QR Code Pix automático.
                  </p>
                ) : (
                  <>
                    {qrDataUrl && (
                      <div className="flex justify-center py-1">
                        <img
                          src={qrDataUrl}
                          alt="QR Code Pix"
                          className="w-40 h-40 rounded-2xl bg-white p-2"
                        />
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleCopyPix}
                        className="py-2 px-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] font-black text-white flex items-center justify-center gap-1.5"
                      >
                        {copiedPix ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            Pix Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-orange-400" />
                            Copiar Pix
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleSendWhatsApp}
                        className="py-2 px-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-black flex items-center justify-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </button>
                    </div>
                  </>
                )}

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-neutral-900">
                  <button
                    type="button"
                    onClick={handlePrintSaaSReceipt}
                    className="py-2 px-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] font-black text-white flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5 text-orange-400" />
                    {selectedCharge?.status === 'pago' ? 'Comprovante PDF' : 'Pedido PDF'}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintSaaSContract}
                    className="py-2 px-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] font-black text-white flex items-center justify-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-orange-400" />
                    Contrato SaaS
                  </button>
                </div>
              </div>

              {/* Charge History */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">
                  Histórico de Faturas ({charges.length})
                </p>
                {charges.length === 0 ? (
                  <p className="text-[11px] text-neutral-500 text-center py-3 rounded-xl bg-black border border-neutral-900">
                    Nenhuma fatura gerada para esta academia ainda.
                  </p>
                ) : (
                  charges.map((c) => {
                    const isSelected = selectedCharge?.id === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => setSelectedChargeId(c.id)}
                        className={`p-2.5 rounded-xl border cursor-pointer transition-colors space-y-1.5 ${
                          isSelected
                            ? 'bg-neutral-900 border-orange-500/50'
                            : 'bg-black border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-black text-white truncate">
                              {c.monthLabel} • {formatBRL(c.amountBRL)}
                            </p>
                            <p className="text-[10px] text-neutral-400">
                              Venc.: {formatDateBR(c.dueDateISO)}
                              {c.paidAtISO ? ` • Pago em ${formatDateBR(c.paidAtISO)}` : ''}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase shrink-0 ${
                              c.status === 'pago'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : c.status === 'atrasado'
                                ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            }`}
                          >
                            {c.status}
                          </span>
                        </div>

                        <div
                          className="flex items-center gap-1 pt-1 border-t border-neutral-800/80"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onMarkChargeStatus(gym.id, c.id, 'pago')}
                            className="flex-1 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-[10px] font-black flex items-center justify-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Pago
                          </button>
                          <button
                            type="button"
                            onClick={() => onMarkChargeStatus(gym.id, c.id, 'pendente')}
                            className="flex-1 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-[10px] font-black flex items-center justify-center gap-1"
                          >
                            <Clock className="w-3 h-3" />
                            Pendente
                          </button>
                          <button
                            type="button"
                            onClick={() => onMarkChargeStatus(gym.id, c.id, 'atrasado')}
                            className="flex-1 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 text-[10px] font-black flex items-center justify-center gap-1"
                          >
                            <AlertTriangle className="w-3 h-3" />
                            Atrasado
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCharge(gym.id, c.id)}
                            className="p-1.5 rounded-lg bg-neutral-950 text-neutral-500 hover:text-red-400"
                            title="Excluir fatura"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
