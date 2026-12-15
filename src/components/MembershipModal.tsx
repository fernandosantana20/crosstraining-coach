import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  PauseCircle,
  PlayCircle,
  Plus,
  QrCode,
  RefreshCw,
  ShieldAlert,
  X,
  XCircle,
  Printer,
  FileText,
} from 'lucide-react';
import {
  BillingCharge,
  BillingCycle,
  DocumentTemplatesConfig,
  MembershipPlan,
  MembershipStatus,
  PaymentMethod,
  PixConfig,
  Student,
  UserProfile,
} from '../types';
import { PixQrModal } from './PixQrModal';
import {
  addBillingCycle,
  formatBRL,
  formatDateBR,
  getPlanById,
} from '../utils/billing';
import { generatePixPayload } from '../utils/pix';
import {
  DEFAULT_DOCUMENT_TEMPLATES,
  buildContractHtml,
  buildReceiptHtml,
  fillContractVariables,
  openPrintableHtml,
} from '../utils/documentTemplates';

interface MembershipModalProps {
  student: Student;
  plans: MembershipPlan[];
  pixConfig: PixConfig;
  companyProfile?: UserProfile;
  appLogoUrl?: string;
  documentTemplates?: DocumentTemplatesConfig;
  onClose: () => void;
  onEnrollOrChangePlan: (
    studentId: string,
    params: {
      planId: BillingCycle;
      customPriceBRL?: number;
      paymentMethod?: PaymentMethod;
      autoRenew?: boolean;
      paidImmediately?: boolean;
      startDateISO?: string;
    }
  ) => void;
  onMarkChargePaid: (
    studentId: string,
    chargeId: string,
    paymentMethod?: PaymentMethod
  ) => void;
  onGenerateNextCharge: (studentId: string) => void;
  onUpdateSettings: (
    studentId: string,
    patch: {
      autoRenew?: boolean;
      paymentMethod?: PaymentMethod;
      status?: MembershipStatus;
      priceBRL?: number;
    }
  ) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  'PIX',
  'Cartão de Crédito',
  'Débito',
  'Dinheiro',
  'Boleto',
];

export function getStatusBadgeClasses(status: MembershipStatus): string {
  switch (status) {
    case 'ativa':
      return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
    case 'pendente':
      return 'bg-white/10 text-white border-white/25';
    case 'atrasada':
      return 'bg-red-500/20 text-red-400 border-red-500/40';
    case 'trancada':
      return 'bg-neutral-800 text-neutral-300 border-neutral-700';
    case 'cancelada':
      return 'bg-neutral-900 text-neutral-500 border-neutral-800';
  }
}

export function getStatusLabel(status: MembershipStatus): string {
  switch (status) {
    case 'ativa':
      return 'Matrícula Ativa';
    case 'pendente':
      return 'Pagamento Pendente';
    case 'atrasada':
      return 'Cobrança Atrasada';
    case 'trancada':
      return 'Matrícula Trancada';
    case 'cancelada':
      return 'Cancelada';
  }
}

export const MembershipModal: React.FC<MembershipModalProps> = ({
  student,
  plans,
  pixConfig,
  companyProfile,
  appLogoUrl,
  documentTemplates = DEFAULT_DOCUMENT_TEMPLATES,
  onClose,
  onEnrollOrChangePlan,
  onMarkChargePaid,
  onGenerateNextCharge,
  onUpdateSettings,
}) => {
  const membership = student.membership;
  const [section, setSection] = useState<'plan' | 'charges'>(
    membership ? 'charges' : 'plan'
  );
  const [selectedPlanId, setSelectedPlanId] = useState<BillingCycle>(
    membership?.planId || 'mensal'
  );
  const [customPrice, setCustomPrice] = useState<string>(
    membership
      ? String(membership.priceBRL)
      : String(getPlanById(plans, 'mensal').priceBRL)
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    membership?.paymentMethod || 'PIX'
  );
  const [autoRenew, setAutoRenew] = useState<boolean>(
    membership?.autoRenew ?? true
  );
  const [paidImmediately, setPaidImmediately] = useState<boolean>(true);
  const [startDate, setStartDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pixCharge, setPixCharge] = useState<BillingCharge | null>(null);

  const selectedPlan = useMemo(
    () => getPlanById(plans, selectedPlanId),
    [plans, selectedPlanId]
  );

  const previewNextDate = useMemo(() => {
    const base = new Date(`${startDate}T12:00:00`);
    const safeBase = Number.isNaN(base.getTime()) ? new Date() : base;
    return addBillingCycle(safeBase, selectedPlanId);
  }, [startDate, selectedPlanId]);

  const handleSelectPlan = (plan: MembershipPlan) => {
    setSelectedPlanId(plan.id);
    setCustomPrice(String(plan.priceBRL));
  };

  const handlePrintStudentContract = () => {
    const body = fillContractVariables(documentTemplates.studentContractBody, {
      NOME_ACADEMIA: companyProfile?.companyLegalName || companyProfile?.gymName || pixConfig.merchantName,
      CNPJ_ACADEMIA: companyProfile?.cnpj || '',
      ENDERECO_ACADEMIA: companyProfile?.gymAddress || '',
      TELEFONE_ACADEMIA: companyProfile?.gymPhone || '',
      EMAIL_ACADEMIA: companyProfile?.gymEmail || '',
      NOME_ALUNO: student.name,
      CPF_ALUNO: student.cpf || '',
      ENDERECO_ALUNO: student.address || '',
      MATRICULA_ALUNO: membership?.enrollmentCode || student.id,
      PLANO_ALUNO: selectedPlan.name,
      VALOR_PLANO: formatBRL(membership?.priceBRL ?? selectedPlan.priceBRL),
      FORMA_PAGAMENTO: membership?.paymentMethod || paymentMethod,
      DATA_HOJE: new Date().toLocaleDateString('pt-BR'),
    });
    const html = buildContractHtml({
      title: documentTemplates.studentContractTitle,
      bodyText: body,
      partyALabel: `${companyProfile?.gymName || pixConfig.merchantName} (Academia)`,
      partyBLabel: `${student.name} (Aluno)`,
      accentColor: documentTemplates.receiptLayout.accentColor,
      logoUrl: documentTemplates.receiptLayout.showLogo ? appLogoUrl : undefined,
    });
    openPrintableHtml(html);
  };

  const handlePrintChargeDocument = (ch: BillingCharge) => {
    const isPaid = ch.status === 'pago';
    const pixCode =
      !isPaid && pixConfig.pixKey?.trim()
        ? generatePixPayload({
            pixKey: pixConfig.pixKey,
            merchantName: pixConfig.merchantName,
            merchantCity: pixConfig.merchantCity,
            amountBRL: ch.amountBRL,
            txId: ch.id.replace(/[^a-zA-Z0-9]/g, '').slice(-20),
            description: `${ch.planName} ${student.name}`.slice(0, 40),
          })
        : undefined;
    const html = buildReceiptHtml(
      {
        kind: isPaid ? 'receipt' : 'order',
        documentNumber: ch.id.slice(-8).toUpperCase(),
        issueDateBR: new Date().toLocaleDateString('pt-BR'),
        dueDateBR: formatDateBR(ch.dueDateISO),
        paidAtBR: ch.paidAtISO ? formatDateBR(ch.paidAtISO) : undefined,
        statusLabel:
          ch.status === 'pago'
            ? 'PAGO'
            : ch.status === 'atrasado'
            ? 'ATRASADO'
            : ch.status === 'cancelado'
            ? 'CANCELADO'
            : 'PENDENTE',
        isPaid,
        issuerName: companyProfile?.companyLegalName || companyProfile?.gymName || pixConfig.merchantName,
        issuerDocument: companyProfile?.cnpj,
        issuerAddress: companyProfile?.gymAddress,
        issuerLogoUrl: appLogoUrl,
        customerName: student.name,
        customerDocument: student.cpf,
        customerExtra: `Matrícula: ${membership?.enrollmentCode || student.id}`,
        items: [
          {
            description: `${ch.planName} — ${ch.cycleLabel}`,
            qty: 1,
            unitPriceBRL: ch.amountBRL,
            totalBRL: ch.amountBRL,
          },
        ],
        totalBRL: ch.amountBRL,
        paymentMethod: ch.paymentMethod || membership?.paymentMethod || 'PIX',
        pixCode,
      },
      documentTemplates.receiptLayout
    );
    openPrintableHtml(html);
  };

  const handleApplyPlan = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = parseFloat(customPrice.replace(',', '.'));
    onEnrollOrChangePlan(student.id, {
      planId: selectedPlanId,
      customPriceBRL:
        !Number.isNaN(numericPrice) && numericPrice > 0
          ? numericPrice
          : selectedPlan.priceBRL,
      paymentMethod,
      autoRenew,
      paidImmediately,
      startDateISO: new Date(`${startDate}T12:00:00`).toISOString(),
    });
    setFeedback(
      `Plano ${selectedPlan.name} ativado! Próxima cobrança recorrente em ${formatDateBR(
        previewNextDate.toISOString()
      )}.`
    );
    setSection('charges');
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleCopyChargeMessage = (
    chargeId: string,
    planName: string,
    cycleLabel: string,
    amountBRL: number,
    dueDateISO: string
  ) => {
    const msg = `Olá ${student.name}! Segue o resumo da sua matrícula (${
      membership?.enrollmentCode || 'CrossTraining'
    }):\nPlano: ${cycleLabel}\nValor do ciclo: ${formatBRL(
      amountBRL
    )}\nVencimento: ${formatDateBR(dueDateISO)}\nForma: ${
      membership?.paymentMethod || 'PIX'
    }\nObs.: Cobrança única referente ao período completo (${planName}).`;
    navigator.clipboard?.writeText(msg).catch(() => {});
    setCopiedId(chargeId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-neutral-950 border border-neutral-800 shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-900 flex items-center justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-orange-500 shrink-0" />
              <h3 className="text-sm font-black text-white truncate">
                Matrícula & Cobrança — {student.name}
              </h3>
            </div>
            <div className="flex items-center gap-2 mt-1">
              {membership ? (
                <>
                  <span className="text-[10px] font-mono text-neutral-400">
                    {membership.enrollmentCode}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadgeClasses(
                      membership.status
                    )}`}
                  >
                    {getStatusLabel(membership.status)}
                  </span>
                </>
              ) : (
                <span className="text-[11px] text-neutral-400">
                  Aluno sem plano ativo — escolha um ciclo abaixo
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-neutral-900 flex gap-2">
          <button
            onClick={() => setSection('charges')}
            className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
              section === 'charges'
                ? 'bg-orange-500 text-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white'
            }`}
          >
            Cobranças ({membership?.charges.length || 0})
          </button>
          <button
            onClick={() => setSection('plan')}
            className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
              section === 'plan'
                ? 'bg-orange-500 text-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white'
            }`}
          >
            {membership ? 'Trocar Plano' : 'Escolher Plano'}
          </button>
        </div>

        {feedback && (
          <div className="mx-5 mt-3 p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/40 text-[11px] font-bold text-orange-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {section === 'plan' ? (
            <form onSubmit={handleApplyPlan} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-neutral-400 block mb-2">
                  Selecione o Plano (Cobrança Única por Ciclo)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {plans.map((p) => {
                    const active = selectedPlanId === p.id;
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => handleSelectPlan(p)}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          active
                            ? 'bg-orange-500/15 border-orange-500 text-white'
                            : 'bg-black border-neutral-800 text-neutral-300 hover:border-neutral-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-black">{p.name}</span>
                          {active && (
                            <Check className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-sm font-black text-orange-400 mt-0.5">
                          {formatBRL(p.priceBRL)}
                        </p>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          {p.recurrenceLabel}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Exact Recurrence Rule Preview */}
              <div className="p-3 rounded-2xl bg-orange-500/10 border border-orange-500/30 space-y-1">
                <p className="text-[11px] font-black text-orange-400 flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regra de Recorrência — Plano {selectedPlan.name}
                </p>
                <p className="text-[11px] text-neutral-200 leading-relaxed">
                  {selectedPlan.description}
                </p>
                <p className="text-[11px] text-white font-bold pt-0.5">
                  1ª cobrança em {formatDateBR(`${startDate}T12:00:00`)} • Próxima
                  cobrança recorrente somente em{' '}
                  <span className="text-orange-400">
                    {formatDateBR(previewNextDate.toISOString())}
                  </span>
                  .
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-neutral-400 block mb-1">
                    Valor do Ciclo (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-neutral-400 block mb-1">
                    Início do Ciclo
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-neutral-400 block mb-1">
                  Forma de Pagamento Padrão
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as PaymentMethod)
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center justify-between p-3 rounded-2xl bg-black border border-neutral-800 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-white">
                      Renovação automática por ciclo
                    </p>
                    <p className="text-[10px] text-neutral-400">
                      Gera nova cobrança automaticamente ao fim de cada período ({selectedPlan.recurrenceLabel.toLowerCase()})
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoRenew}
                    onChange={(e) => setAutoRenew(e.target.checked)}
                    className="w-4 h-4 accent-orange-500"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-2xl bg-black border border-neutral-800 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-white">
                      Marcar 1ª cobrança como Paga agora
                    </p>
                    <p className="text-[10px] text-neutral-400">
                      Desmarque para deixar a cobrança em aberto (Pendente)
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={paidImmediately}
                    onChange={(e) => setPaidImmediately(e.target.checked)}
                    className="w-4 h-4 accent-orange-500"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-black font-black text-xs flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                {membership ? 'Salvar Novo Plano & Ciclo' : 'Confirmar Matrícula'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {membership ? (
                <>
                  {/* Current Plan Summary */}
                  <div className="p-4 rounded-2xl bg-black border border-neutral-800 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">
                          Plano Atual
                        </p>
                        <p className="text-base font-black text-white">
                          Plano {getPlanById(plans, membership.planId).name}{' '}
                          <span className="text-orange-400">
                            • {formatBRL(membership.priceBRL)}
                          </span>
                        </p>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          {getPlanById(plans, membership.planId).recurrenceLabel} •{' '}
                          {membership.paymentMethod} •{' '}
                          {membership.autoRenew
                            ? 'Renovação automática'
                            : 'Renovação manual'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-900">
                      <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-900">
                        <p className="text-[9px] uppercase font-bold text-neutral-500">
                          Início
                        </p>
                        <p className="text-xs font-black text-white mt-0.5 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-neutral-400" />
                          {formatDateBR(membership.startDateISO)}
                        </p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-neutral-950 border border-orange-500/30">
                        <p className="text-[9px] uppercase font-bold text-orange-400">
                          Próxima Cobrança
                        </p>
                        <p className="text-xs font-black text-white mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-orange-500" />
                          {formatDateBR(membership.nextBillingDateISO)}
                        </p>
                      </div>
                    </div>

                    {/* Quick Status & Next Cycle Controls */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onGenerateNextCharge(student.id);
                          setFeedback(
                            'Nova cobrança gerada respeitando o ciclo completo do plano!'
                          );
                          setTimeout(() => setFeedback(null), 3500);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-orange-500 text-black font-black text-[11px] flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Gerar Próximo Ciclo
                      </button>

                      {membership.status === 'trancada' ||
                      membership.status === 'cancelada' ? (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSettings(student.id, { status: 'ativa' })
                          }
                          className="py-2 px-3 rounded-xl bg-neutral-900 border border-neutral-700 text-white font-bold text-[11px] flex items-center gap-1"
                        >
                          <PlayCircle className="w-3.5 h-3.5 text-orange-400" />
                          Reativar
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSettings(student.id, { status: 'trancada' })
                            }
                            className="py-2 px-3 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white font-bold text-[11px] flex items-center gap-1"
                            title="Trancar matrícula temporariamente"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                            Trancar
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSettings(student.id, { status: 'cancelada' })
                            }
                            className="py-2 px-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-red-400 font-bold text-[11px] flex items-center gap-1"
                            title="Cancelar matrícula"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={handlePrintStudentContract}
                        className="py-2 px-3 rounded-xl bg-neutral-900 border border-orange-500/40 text-orange-400 hover:bg-orange-500 hover:text-black font-black text-[11px] flex items-center gap-1"
                        title="Gerar e imprimir Contrato do Aluno em PDF"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Contrato PDF
                      </button>
                    </div>
                  </div>

                  {/* Charges History */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-black uppercase tracking-wider text-neutral-400">
                      Histórico de Cobranças ({membership.charges.length})
                    </p>
                    {membership.charges.map((ch) => (
                      <div
                        key={ch.id}
                        className="p-3.5 rounded-2xl bg-black border border-neutral-800 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-black text-white">
                              {ch.cycleLabel}
                            </p>
                            <p className="text-[10px] text-neutral-400 mt-0.5">
                              Vigência: {formatDateBR(ch.periodStartISO)} até{' '}
                              {formatDateBR(ch.periodEndISO)}
                            </p>
                            <p className="text-[10px] text-neutral-500">
                              Vencimento: {formatDateBR(ch.dueDateISO)}
                              {ch.paidAtISO
                                ? ` • Pago em ${formatDateBR(ch.paidAtISO)}`
                                : ''}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-black text-white">
                              {formatBRL(ch.amountBRL)}
                            </p>
                            <span
                              className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                ch.status === 'pago'
                                  ? 'bg-orange-500/20 text-orange-400 border-orange-500/40'
                                  : ch.status === 'atrasado'
                                  ? 'bg-red-500/20 text-red-400 border-red-500/40'
                                  : 'bg-white/10 text-white border-white/25'
                              }`}
                            >
                              {ch.status === 'pago'
                                ? 'Pago'
                                : ch.status === 'atrasado'
                                ? 'Atrasado'
                                : ch.status === 'cancelado'
                                ? 'Cancelado'
                                : 'Pendente'}
                            </span>
                          </div>
                        </div>

                        {ch.status !== 'pago' && ch.status !== 'cancelado' && (
                          <div className="flex gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                onMarkChargePaid(
                                  student.id,
                                  ch.id,
                                  membership.paymentMethod
                                )
                              }
                              className="flex-1 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black font-black text-[11px] flex items-center justify-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Confirmar Pagamento
                            </button>
                            <button
                              type="button"
                              onClick={() => setPixCharge(ch)}
                              className="px-3 py-2 rounded-xl bg-neutral-900 border border-orange-500/40 text-orange-400 hover:bg-orange-500 hover:text-black font-black text-[11px] flex items-center gap-1"
                              title="Gerar QR Code PIX Copia e Cola"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              PIX
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyChargeMessage(
                                  ch.id,
                                  ch.planName,
                                  ch.cycleLabel,
                                  ch.amountBRL,
                                  ch.dueDateISO
                                )
                              }
                              className="px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-neutral-200 hover:text-white font-bold text-[11px] flex items-center gap-1"
                              title="Copiar mensagem de cobrança para WhatsApp"
                            >
                              {copiedId === ch.id ? (
                                <Check className="w-3.5 h-3.5 text-orange-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              {copiedId === ch.id ? 'Copiado' : 'Cobrar'}
                            </button>
                          </div>
                        )}

                        <div className="pt-1 border-t border-neutral-900 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handlePrintChargeDocument(ch)}
                            className="px-2.5 py-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-[10px] font-black text-neutral-200 flex items-center gap-1"
                          >
                            <Printer className="w-3 h-3 text-orange-400" />
                            {ch.status === 'pago' ? 'Comprovante PDF' : 'Pedido PDF'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="p-6 rounded-2xl bg-black border border-neutral-800 text-center space-y-3">
                  <ShieldAlert className="w-8 h-8 text-orange-500 mx-auto" />
                  <p className="text-xs font-bold text-white">
                    Este aluno ainda não possui matrícula ativa.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSection('plan')}
                    className="px-4 py-2 rounded-xl bg-orange-500 text-black font-black text-xs"
                  >
                    Escolher Plano Agora
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {pixCharge && membership && (
        <PixQrModal
          studentName={student.name}
          enrollmentCode={membership.enrollmentCode}
          cycleLabel={pixCharge.cycleLabel}
          amountBRL={pixCharge.amountBRL}
          dueDateISO={pixCharge.dueDateISO}
          pixConfig={pixConfig}
          onClose={() => setPixCharge(null)}
        />
      )}
    </div>
  );
};
