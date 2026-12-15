import React, { useState } from 'react';
import {
  FileText,
  Receipt,
  Printer,
  RotateCcw,
  Check,
  Copy,
  Building2,
  UserCheck,
  Scale,
  Palette,
} from 'lucide-react';
import {
  DocumentLayoutPreset,
  DocumentTemplatesConfig,
  GymTenant,
  Student,
  UserProfile,
} from '../types';
import {
  DEFAULT_DOCUMENT_TEMPLATES,
  DEFAULT_RECEIPT_LAYOUT,
  DEFAULT_SAAS_CONTRACT_BODY,
  DEFAULT_STUDENT_CONTRACT_BODY,
  buildContractHtml,
  buildReceiptHtml,
  fillContractVariables,
  openPrintableHtml,
} from '../utils/documentTemplates';
import { formatBRL } from '../utils/billing';

interface DocumentsStudioPanelProps {
  templates: DocumentTemplatesConfig;
  appLogoUrl?: string;
  companyProfile: UserProfile;
  gyms: GymTenant[];
  students: Student[];
  onUpdateTemplates: (patch: Partial<DocumentTemplatesConfig>) => void;
}

const LAYOUT_PRESETS: {
  id: DocumentLayoutPreset;
  name: string;
  desc: string;
}[] = [
  { id: 'classic', name: 'Clássico Executivo', desc: 'A4 branco com barra de cor e tabela limpa' },
  { id: 'modern_dark', name: 'Moderno Fitness', desc: 'Visual dark de alto impacto com destaque' },
  { id: 'minimal', name: 'Minimalista Clean', desc: 'Editorial leve, econômico em tinta' },
  { id: 'thermal_80mm', name: 'Cupom Térmico 80mm', desc: 'Formato estreito para balcão/recibo' },
];

export const DocumentsStudioPanel: React.FC<DocumentsStudioPanelProps> = ({
  templates,
  appLogoUrl,
  companyProfile,
  gyms,
  students,
  onUpdateTemplates,
}) => {
  const [subTab, setSubTab] = useState<'receipts' | 'saas_contract' | 'student_contract'>(
    'receipts'
  );
  const [selectedGymId, setSelectedGymId] = useState(gyms[0]?.id || 'default');
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [previewKind, setPreviewKind] = useState<'order' | 'receipt'>('receipt');
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedContract, setCopiedContract] = useState(false);

  const layout = templates.receiptLayout || DEFAULT_RECEIPT_LAYOUT;
  const flashSaved = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1600);
  };

  const updateLayout = (patch: Partial<typeof layout>) => {
    onUpdateTemplates({ receiptLayout: { ...layout, ...patch } });
    flashSaved();
  };

  const selectedGym = gyms.find((g) => g.id === selectedGymId) || gyms[0];
  const selectedStudent = students.find((s) => s.id === selectedStudentId) || students[0];
  const todayBR = new Date().toLocaleDateString('pt-BR');

  const getFilledSaasContract = () => {
    const isDefault = selectedGym?.id === 'default';
    return fillContractVariables(templates.saasContractBody || DEFAULT_SAAS_CONTRACT_BODY, {
      DEV_EMPRESA: templates.devCompanyName,
      DEV_DOCUMENTO: templates.devDocument,
      DEV_ENDERECO: templates.devAddress,
      DEV_CIDADE: templates.devCity,
      DEV_EMAIL: templates.devEmail,
      NOME_ACADEMIA: selectedGym?.name || companyProfile.gymName,
      CNPJ_ACADEMIA: isDefault ? companyProfile.cnpj || '' : '',
      ENDERECO_ACADEMIA: isDefault
        ? companyProfile.gymAddress || ''
        : selectedGym?.city || '',
      NOME_GESTOR: isDefault ? companyProfile.name : selectedGym?.ownerUsername || 'Gestor',
      PLANO_SAAS: selectedGym?.planTier?.toUpperCase() || 'ACADEMIA PRO',
      LIMITE_ALUNOS: selectedGym?.maxStudents || 200,
      LIMITE_TREINADORES: selectedGym?.maxTrainers || 15,
      VALOR_MENSAL: formatBRL(selectedGym?.monthlyPriceBRL || 149.9),
      DIA_VENCIMENTO: selectedGym?.billingDay || 10,
      DATA_HOJE: todayBR,
    });
  };

  const getFilledStudentContract = () => {
    return fillContractVariables(templates.studentContractBody || DEFAULT_STUDENT_CONTRACT_BODY, {
      NOME_ACADEMIA: companyProfile.companyLegalName || companyProfile.gymName,
      CNPJ_ACADEMIA: companyProfile.cnpj || '',
      ENDERECO_ACADEMIA: companyProfile.gymAddress || '',
      TELEFONE_ACADEMIA: companyProfile.gymPhone || '',
      EMAIL_ACADEMIA: companyProfile.gymEmail || '',
      NOME_ALUNO: selectedStudent?.name || '',
      CPF_ALUNO: selectedStudent?.cpf || '',
      ENDERECO_ALUNO: selectedStudent?.address || '',
      MATRICULA_ALUNO: selectedStudent?.membership?.enrollmentCode || selectedStudent?.id || '',
      PLANO_ALUNO: selectedStudent?.membership?.planId?.toUpperCase() || 'MENSAL',
      VALOR_PLANO: formatBRL(selectedStudent?.membership?.priceBRL || 119.9),
      FORMA_PAGAMENTO: selectedStudent?.membership?.paymentMethod || 'PIX',
      DATA_HOJE: todayBR,
    });
  };

  const handlePrintSampleReceipt = () => {
    const html = buildReceiptHtml(
      {
        kind: previewKind,
        documentNumber: previewKind === 'receipt' ? 'REC-2026-001' : 'PED-2026-001',
        issueDateBR: todayBR,
        dueDateBR: todayBR,
        paidAtBR: previewKind === 'receipt' ? todayBR : undefined,
        statusLabel: previewKind === 'receipt' ? 'PAGO' : 'AGUARDANDO PAGAMENTO',
        isPaid: previewKind === 'receipt',
        issuerName: companyProfile.companyLegalName || companyProfile.gymName,
        issuerDocument: companyProfile.cnpj || templates.devDocument,
        issuerAddress: companyProfile.gymAddress || templates.devAddress,
        issuerLogoUrl: appLogoUrl,
        customerName: selectedStudent?.name || 'Aluno Exemplo',
        customerDocument: selectedStudent?.cpf || '000.000.000-00',
        customerExtra: `Matrícula: ${selectedStudent?.membership?.enrollmentCode || 'CT-001'}`,
        items: [
          {
            description: 'Mensalidade Academia / Plano CrossTraining',
            qty: 1,
            unitPriceBRL: 149.9,
            totalBRL: 149.9,
          },
        ],
        totalBRL: 149.9,
        paymentMethod: 'PIX',
        pixCode:
          previewKind === 'order'
            ? '00020126360014br.gov.bcb.pix0114exemplo@pix.com5204000053039865802BR5915CROSSTRAINING6009SAO PAULO6304ABCD'
            : undefined,
      },
      layout
    );
    openPrintableHtml(html);
  };

  const handlePrintSaasContract = () => {
    const body = getFilledSaasContract();
    const html = buildContractHtml({
      title: templates.saasContractTitle || DEFAULT_DOCUMENT_TEMPLATES.saasContractTitle,
      bodyText: body,
      partyALabel: `${templates.devCompanyName} (Licenciante)`,
      partyBLabel: `${selectedGym?.name || companyProfile.gymName} (Licenciada)`,
      accentColor: layout.accentColor,
      logoUrl: layout.showLogo ? appLogoUrl : undefined,
    });
    openPrintableHtml(html);
  };

  const handlePrintStudentContract = () => {
    const body = getFilledStudentContract();
    const html = buildContractHtml({
      title: templates.studentContractTitle || DEFAULT_DOCUMENT_TEMPLATES.studentContractTitle,
      bodyText: body,
      partyALabel: `${companyProfile.gymName} (Academia)`,
      partyBLabel: `${selectedStudent?.name || 'Aluno(a)'} (Contratante)`,
      accentColor: layout.accentColor,
      logoUrl: layout.showLogo ? appLogoUrl : undefined,
    });
    openPrintableHtml(html);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 2000);
  };

  return (
    <div className="space-y-3">
      {/* Header Banner */}
      <div className="p-3.5 rounded-3xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
            <Scale className="w-4 h-4" />
            Estúdio de Documentos, Recibos & Contratos
          </h2>
          <p className="text-[10px] text-neutral-400 mt-0.5">
            Personalize o layout de pedidos/comprovantes e os contratos jurídicos (Leis BR).
          </p>
        </div>
        {savedNotice && (
          <span className="text-[10px] font-black text-emerald-400 flex items-center gap-1 shrink-0">
            <Check className="w-3 h-3" /> Salvo
          </span>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-neutral-950 border border-neutral-800">
        <button
          type="button"
          onClick={() => setSubTab('receipts')}
          className={`py-2 px-1.5 rounded-xl text-[10px] font-black flex items-center justify-center gap-1 transition-colors ${
            subTab === 'receipts' ? 'bg-orange-500 text-black' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Receipt className="w-3.5 h-3.5 shrink-0" />
          Recibos/Pedidos
        </button>
        <button
          type="button"
          onClick={() => setSubTab('saas_contract')}
          className={`py-2 px-1.5 rounded-xl text-[10px] font-black flex items-center justify-center gap-1 transition-colors ${
            subTab === 'saas_contract'
              ? 'bg-orange-500 text-black'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          Dev ↔ Academia
        </button>
        <button
          type="button"
          onClick={() => setSubTab('student_contract')}
          className={`py-2 px-1.5 rounded-xl text-[10px] font-black flex items-center justify-center gap-1 transition-colors ${
            subTab === 'student_contract'
              ? 'bg-orange-500 text-black'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5 shrink-0" />
          Academia ↔ Aluno
        </button>
      </div>

      {/* TAB 1: RECEIPT & ORDER LAYOUT EDITOR */}
      {subTab === 'receipts' && (
        <div className="space-y-3">
          {/* Preset Picker */}
          <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" />
                Escolha o Layout do Comprovante / Pedido
              </p>
              <button
                type="button"
                onClick={() => updateLayout(DEFAULT_RECEIPT_LAYOUT)}
                className="text-[10px] font-bold text-neutral-400 hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Padrão
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {LAYOUT_PRESETS.map((p) => {
                const active = layout.preset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => updateLayout({ preset: p.id })}
                    className={`p-2.5 rounded-2xl border text-left transition-colors ${
                      active
                        ? 'bg-orange-500/15 border-orange-500 text-white'
                        : 'bg-black border-neutral-800 text-neutral-300 hover:border-neutral-700'
                    }`}
                  >
                    <p className="text-xs font-black">{p.name}</p>
                    <p className="text-[10px] text-neutral-400 mt-0.5 leading-snug">{p.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Color + Titles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div>
                <label className="text-[10px] font-bold text-neutral-400">Título do Pedido / Fatura</label>
                <input
                  type="text"
                  value={layout.orderTitle}
                  onChange={(e) => updateLayout({ orderTitle: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-neutral-400">Título do Comprovante</label>
                <input
                  type="text"
                  value={layout.receiptTitle}
                  onChange={(e) => updateLayout({ receiptTitle: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
              <div>
                <label className="text-[10px] font-bold text-neutral-400 block">Cor de Destaque</label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={layout.accentColor}
                    onChange={(e) => updateLayout({ accentColor: e.target.value })}
                    className="w-9 h-9 rounded-lg bg-black border border-neutral-800 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={layout.accentColor}
                    onChange={(e) => updateLayout({ accentColor: e.target.value })}
                    className="flex-1 px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-mono text-white"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="text-[10px] font-bold text-neutral-400">Rodapé / Observação</label>
                <input
                  type="text"
                  value={layout.footerNote}
                  onChange={(e) => updateLayout({ footerNote: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
                />
              </div>
            </div>

            {/* Visibility toggles */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {[
                { key: 'showLogo' as const, label: 'Exibir Logotipo' },
                { key: 'showCnpjAddress' as const, label: 'Exibir CNPJ e Endereço' },
                { key: 'showPixCode' as const, label: 'Exibir QR/Pix no Pedido' },
                { key: 'showSignatureLine' as const, label: 'Linha de Assinatura' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2 p-2 rounded-xl bg-black border border-neutral-800 text-[11px] font-bold text-neutral-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(layout[item.key])}
                    onChange={(e) => updateLayout({ [item.key]: e.target.checked })}
                    className="accent-orange-500 w-4 h-4"
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>

          {/* Live Mini Preview + Print PDF test */}
          <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
                Prévia ao Vivo ({LAYOUT_PRESETS.find((p) => p.id === layout.preset)?.name})
              </p>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewKind('order')}
                  className={`px-2 py-1 rounded-lg text-[10px] font-black ${
                    previewKind === 'order' ? 'bg-orange-500 text-black' : 'bg-black text-neutral-400'
                  }`}
                >
                  Pedido
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewKind('receipt')}
                  className={`px-2 py-1 rounded-lg text-[10px] font-black ${
                    previewKind === 'receipt' ? 'bg-orange-500 text-black' : 'bg-black text-neutral-400'
                  }`}
                >
                  Comprovante
                </button>
              </div>
            </div>

            {/* Visual Preview Card */}
            <div
              className={`rounded-2xl p-3.5 border transition-all mx-auto ${
                layout.preset === 'thermal_80mm' ? 'max-w-[260px] font-mono' : 'w-full'
              } ${
                layout.preset === 'modern_dark'
                  ? 'bg-neutral-900 border-neutral-700 text-white'
                  : 'bg-white border-neutral-300 text-neutral-900'
              }`}
              style={{
                borderTopWidth: layout.preset === 'minimal' ? '1px' : '5px',
                borderTopColor: layout.preset === 'minimal' ? undefined : layout.accentColor,
              }}
            >
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-current/10">
                <div className="flex items-center gap-2 min-w-0">
                  {layout.showLogo && appLogoUrl && (
                    <img src={appLogoUrl} alt="Logo" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-black truncate">{companyProfile.gymName}</p>
                    {layout.showCnpjAddress && (
                      <p className="text-[9px] opacity-70 truncate">
                        {companyProfile.cnpj || 'CNPJ: 00.000.000/0001-00'}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[9px] font-black" style={{ color: layout.accentColor }}>
                    {previewKind === 'receipt' ? layout.receiptTitle : layout.orderTitle}
                  </p>
                  <p className="text-[9px] opacity-60">Nº 2026-001</p>
                </div>
              </div>
              <div className="py-2 flex items-center justify-between text-[10px]">
                <span className="font-bold">Plano Mensal CrossTraining</span>
                <span className="font-black" style={{ color: layout.accentColor }}>
                  R$ 149,90
                </span>
              </div>
              {layout.footerNote && (
                <p className="text-[9px] opacity-65 text-center pt-1.5 border-t border-current/10">
                  {layout.footerNote}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handlePrintSampleReceipt}
              className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              Testar Impressão / Salvar PDF
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: SAAS CONTRACT (DEV <-> GYM OWNER) */}
      {subTab === 'saas_contract' && (
        <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-orange-400" />
                Contrato SaaS (Desenvolvedor ↔ Proprietário)
              </h3>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                Baseado na Lei do Software (9.609/98), Código Civil, LGPD (13.709/18) e Lei 14.063/20.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onUpdateTemplates({
                  saasContractTitle: DEFAULT_DOCUMENT_TEMPLATES.saasContractTitle,
                  saasContractBody: DEFAULT_SAAS_CONTRACT_BODY,
                });
                flashSaved();
              }}
              className="text-[10px] font-bold text-neutral-400 hover:text-white flex items-center gap-1 shrink-0"
            >
              <RotateCcw className="w-3 h-3" /> Restaurar
            </button>
          </div>

          {/* Licensor (Dev) Details */}
          <div className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
              Seus Dados de Contratada / Licenciante
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={templates.devCompanyName}
                onChange={(e) => {
                  onUpdateTemplates({ devCompanyName: e.target.value });
                  flashSaved();
                }}
                placeholder="Sua Razão Social / Nome"
                className="px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white"
              />
              <input
                type="text"
                value={templates.devDocument}
                onChange={(e) => {
                  onUpdateTemplates({ devDocument: e.target.value });
                  flashSaved();
                }}
                placeholder="Seu CPF ou CNPJ"
                className="px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white"
              />
              <input
                type="text"
                value={templates.devCity}
                onChange={(e) => {
                  onUpdateTemplates({ devCity: e.target.value });
                  flashSaved();
                }}
                placeholder="Cidade/UF (Foro)"
                className="px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white"
              />
              <input
                type="email"
                value={templates.devEmail}
                onChange={(e) => {
                  onUpdateTemplates({ devEmail: e.target.value });
                  flashSaved();
                }}
                placeholder="Seu E-mail Oficial"
                className="px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white"
              />
            </div>
            <input
              type="text"
              value={templates.devAddress}
              onChange={(e) => {
                onUpdateTemplates({ devAddress: e.target.value });
                flashSaved();
              }}
              placeholder="Seu Endereço Completo"
              className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white"
            />
          </div>

          {/* Generate for specific gym */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedGymId}
              onChange={(e) => setSelectedGymId(e.target.value)}
              className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
            >
              {gyms.map((g) => (
                <option key={g.id} value={g.id}>
                  Gerar para: {g.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handlePrintSaasContract}
              className="px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Gerar PDF
            </button>
            <button
              type="button"
              onClick={() => handleCopyText(getFilledSaasContract())}
              className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs font-black text-white flex items-center gap-1.5"
            >
              {copiedContract ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-orange-400" />}
              Copiar
            </button>
          </div>

          {/* Editable clauses */}
          <div>
            <label className="text-[10px] font-bold text-neutral-400 block mb-1">
              Texto do Contrato (Editável • Variáveis: {'{{NOME_ACADEMIA}}'}, {'{{VALOR_MENSAL}}'}, {'{{LIMITE_ALUNOS}}'}, {'{{LIMITE_TREINADORES}}'})
            </label>
            <textarea
              rows={12}
              value={templates.saasContractBody}
              onChange={(e) => {
                onUpdateTemplates({ saasContractBody: e.target.value });
                flashSaved();
              }}
              className="w-full p-3 rounded-2xl bg-black border border-neutral-800 text-xs text-neutral-200 font-mono leading-relaxed focus:outline-none focus:border-orange-500"
            />
          </div>

          <p className="text-[10px] text-neutral-500 bg-black border border-neutral-900 rounded-xl p-2.5">
            Aviso jurídico: modelo elaborado com base na legislação brasileira vigente. Recomenda-se revisão final por um advogado de sua confiança para adequação a particularidades do seu município/estado.
          </p>
        </div>
      )}

      {/* TAB 3: STUDENT CONTRACT (GYM <-> STUDENT) */}
      {subTab === 'student_contract' && (
        <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-orange-400" />
                Contrato da Academia ↔ Aluno
              </h3>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                Baseado no CDC (8.078/90), CONFEF/CREF (9.696/98), LGPD Saúde (13.709/18) e PAR-Q.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onUpdateTemplates({
                  studentContractTitle: DEFAULT_DOCUMENT_TEMPLATES.studentContractTitle,
                  studentContractBody: DEFAULT_STUDENT_CONTRACT_BODY,
                });
                flashSaved();
              }}
              className="text-[10px] font-bold text-neutral-400 hover:text-white flex items-center gap-1 shrink-0"
            >
              <RotateCcw className="w-3 h-3" /> Restaurar
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  Gerar para: {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handlePrintStudentContract}
              className="px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Gerar PDF
            </button>
            <button
              type="button"
              onClick={() => handleCopyText(getFilledStudentContract())}
              className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs font-black text-white flex items-center gap-1.5"
            >
              {copiedContract ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-orange-400" />}
              Copiar
            </button>
          </div>

          <div>
            <label className="text-[10px] font-bold text-neutral-400 block mb-1">
              Texto do Contrato (Editável • Variáveis: {'{{NOME_ACADEMIA}}'}, {'{{NOME_ALUNO}}'}, {'{{CPF_ALUNO}}'}, {'{{PLANO_ALUNO}}'}, {'{{VALOR_PLANO}}'})
            </label>
            <textarea
              rows={12}
              value={templates.studentContractBody}
              onChange={(e) => {
                onUpdateTemplates({ studentContractBody: e.target.value });
                flashSaved();
              }}
              className="w-full p-3 rounded-2xl bg-black border border-neutral-800 text-xs text-neutral-200 font-mono leading-relaxed focus:outline-none focus:border-orange-500"
            />
          </div>

          <p className="text-[10px] text-neutral-500 bg-black border border-neutral-900 rounded-xl p-2.5">
            Este modelo fica disponível também no Painel do Gestor para emitir o contrato preenchido e pronto para assinatura de qualquer aluno.
          </p>
        </div>
      )}
    </div>
  );
};
