import { DocumentTemplatesConfig, ReceiptLayoutConfig } from '../types';

export const DEFAULT_SAAS_CONTRACT_BODY = `CONTRATO DE LICENCIAMENTO DE USO DE SOFTWARE COMO SERVIÇO (SaaS) E PRESTAÇÃO DE SERVIÇOS TECNOLÓGICOS

IDENTIFICAÇÃO DAS PARTES

LICENCIANTE (DESENVOLVEDOR): {{DEV_EMPRESA}}, inscrita no CPF/CNPJ sob o nº {{DEV_DOCUMENTO}}, com sede/domicílio em {{DEV_ENDERECO}}, {{DEV_CIDADE}}, e-mail {{DEV_EMAIL}}, doravante denominada simplesmente LICENCIANTE.

LICENCIADA (ACADEMIA): {{NOME_ACADEMIA}}, inscrita no CNPJ sob o nº {{CNPJ_ACADEMIA}}, com sede em {{ENDERECO_ACADEMIA}}, representada neste ato por seu proprietário/gestor {{NOME_GESTOR}}, doravante denominada simplesmente LICENCIADA.

As partes acima qualificadas celebram o presente Contrato de Licenciamento de Uso de Software (SaaS), regido pela Lei nº 9.609/1998 (Lei do Software), pelo Código Civil Brasileiro (Lei nº 10.406/2002, arts. 421 e 421-A), pela Lei Geral de Proteção de Dados Pessoais — LGPD (Lei nº 13.709/2018), pelo Marco Civil da Internet (Lei nº 12.965/2014) e pela Lei nº 14.063/2020 (Assinatura Eletrônica), mediante as cláusulas e condições seguintes:

CLÁUSULA 1ª — DO OBJETO E NATUREZA DA LICENÇA
1.1. O presente contrato tem por objeto a concessão, pela LICENCIANTE à LICENCIADA, de licença de uso temporária, onerosa, não exclusiva e intransferível do sistema web/aplicativo de gestão de academias, treinos, avaliações físicas, aulas e controle financeiro em nuvem (Software as a Service — SaaS).
1.2. A licença concedida não implica cessão de direitos autorais, venda de código-fonte ou transferência de propriedade intelectual, que permanecem de titularidade exclusiva da LICENCIANTE, nos termos da Lei nº 9.609/1998.

CLÁUSULA 2ª — DO PLANO, LIMITES CONTRATADOS E VALORES
2.1. A LICENCIADA contrata o plano {{PLANO_SAAS}}, com franquia máxima de até {{LIMITE_ALUNOS}} alunos ativos e até {{LIMITE_TREINADORES}} treinadores cadastrados.
2.2. Pela licença de uso, a LICENCIADA pagará à LICENCIANTE a mensalidade no valor de {{VALOR_MENSAL}}, com vencimento todo dia {{DIA_VENCIMENTO}} de cada mês, via PIX ou meio de cobrança acordado.
2.3. Caso a LICENCIADA necessite ampliar o número de alunos ou treinadores acima do limite contratado, deverá solicitar o upgrade de plano junto à LICENCIANTE.
2.4. Os valores poderão ser reajustados anualmente com base na variação positiva do IPCA (IBGE) ou índice oficial que o substitua.

CLÁUSULA 3ª — DA INADIMPLÊNCIA E SUSPENSÃO DE ACESSO
3.1. O atraso no pagamento sujeitará a LICENCIADA à multa moratória de 2% (dois por cento) e juros de 1% (um por cento) ao mês, pro rata die.
3.2. Decorridos 10 (dez) dias do vencimento sem quitação, mediante aviso prévio por WhatsApp ou e-mail, a LICENCIANTE poderá suspender temporariamente o acesso ao sistema até a regularização do débito, sem que isso caracterize descumprimento contratual.

CLÁUSULA 4ª — DA DISPONIBILIDADE (SLA) E SUPORTE
4.1. A LICENCIANTE envidará esforços técnicos para manter a plataforma disponível em 99,5% (noventa e nove vírgula cinco por cento) do tempo mensal, excluídas janelas de manutenção programada previamente informadas e falhas de provedores de internet de terceiros.
4.2. Atualizações evolutivas, correções de segurança e melhorias do sistema são aplicadas de forma contínua em nuvem, sem custo adicional dentro do plano contratado.

CLÁUSULA 5ª — DA PROTEÇÃO DE DADOS PESSOAIS (LGPD — LEI Nº 13.709/2018)
5.1. Para fins da LGPD, a LICENCIADA atua como CONTROLADORA dos dados pessoais e dados sensíveis de saúde de seus alunos, treinadores e colaboradores inseridos no sistema, cabendo-lhe obter os respectivos consentimentos legais.
5.2. A LICENCIANTE atua exclusivamente como OPERADORA, realizando o armazenamento e processamento em infraestrutura de nuvem segura, com isolamento lógico por academia (Row Level Security) e criptografia em trânsito, nos termos do art. 39 da LGPD.
5.3. Em caso de incidente de segurança relevante que afete dados da LICENCIADA, a LICENCIANTE compromete-se a notificá-la em prazo razoável com as medidas de mitigação adotadas.

CLÁUSULA 6ª — DA VIGÊNCIA, RESCISÃO E PORTABILIDADE DE DADOS
6.1. Este contrato vigora por prazo indeterminado a partir de {{DATA_HOJE}}, podendo ser rescindido por qualquer das partes mediante aviso prévio de 30 (trinta) dias, sem multa rescisória caso não haja fidelidade expressa.
6.2. Encerrado o contrato, a LICENCIANTE garantirá à LICENCIADA o prazo de 30 (trinta) dias para exportação de sua base de dados (portabilidade), após o qual os registros poderão ser eliminados de forma segura.

CLÁUSULA 7ª — DA LIMITAÇÃO DE RESPONSABILIDADE
7.1. A LICENCIADA é integralmente responsável pela prescrição de treinos, supervisão técnica de profissionais registrados no CREF e cobranças realizadas junto aos seus alunos.
7.2. Em conformidade com a paridade contratual empresarial (art. 421-A do Código Civil), eventual responsabilidade indenizatória da LICENCIANTE fica limitada ao montante efetivamente pago pela LICENCIADA nos últimos 12 (doze) meses de vigência deste contrato, excluídos lucros cessantes indiretos.

CLÁUSULA 8ª — DA ASSINATURA ELETRÔNICA E DO FORO
8.1. As partes reconhecem a plena validade jurídica deste instrumento celebrado por meio físico ou eletrônico, nos termos da Lei nº 14.063/2020 e da MP nº 2.200-2/2001.
8.2. Fica eleito o foro da comarca de {{DEV_CIDADE}} para dirimir eventuais controvérsias oriundas deste contrato, com renúncia a qualquer outro, por mais privilegiado que seja.

{{DEV_CIDADE}}, {{DATA_HOJE}}.`;

export const DEFAULT_STUDENT_CONTRACT_BODY = `CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE ATIVIDADE FÍSICA, MUSCULAÇÃO E CROSSTRAINING

IDENTIFICAÇÃO DAS PARTES

CONTRATADA (ACADEMIA): {{NOME_ACADEMIA}}, pessoa jurídica de direito privado, inscrita no CNPJ sob o nº {{CNPJ_ACADEMIA}}, localizada em {{ENDERECO_ACADEMIA}}, telefone {{TELEFONE_ACADEMIA}}, e-mail {{EMAIL_ACADEMIA}}, doravante denominada ACADEMIA.

CONTRATANTE (ALUNO): {{NOME_ALUNO}}, inscrito(a) no CPF sob o nº {{CPF_ALUNO}}, residente em {{ENDERECO_ALUNO}}, matrícula nº {{MATRICULA_ALUNO}}, doravante denominado(a) ALUNO(A).

As partes celebram o presente Contrato de Prestação de Serviços de Atividade Física, regido pelo Código de Defesa do Consumidor — CDC (Lei nº 8.078/1990), pela Lei nº 9.696/1998 (Regulamentação do Profissional de Educação Física / Sistema CONFEF-CREF), pela Lei Geral de Proteção de Dados — LGPD (Lei nº 13.709/2018) e pelo Código Civil Brasileiro, mediante as cláusulas seguintes:

CLÁUSULA 1ª — DO OBJETO E ORIENTAÇÃO PROFISSIONAL
1.1. A ACADEMIA disponibilizará ao(à) ALUNO(A) acesso às suas instalações, equipamentos, aulas coletivas/WODs e acompanhamento de treinos via aplicativo oficial, sob orientação de profissionais de Educação Física regularmente registrados no CREF (Lei nº 9.696/1998).
1.2. O(A) ALUNO(A) compromete-se a respeitar as normas internas de convivência, higiene, uso adequado de aparelhos e horários de funcionamento da ACADEMIA.

CLÁUSULA 2ª — DO PLANO, VALOR E FORMA DE PAGAMENTO
2.1. O(A) ALUNO(A) adere ao plano {{PLANO_ALUNO}}, no valor de {{VALOR_PLANO}}, com pagamento via {{FORMA_PAGAMENTO}}.
2.2. Em caso de inadimplência, o acesso às dependências e ao aplicativo poderá ser temporariamente suspenso após o vencimento, sem constrangimento ao consumidor (art. 42 do CDC), incidindo multa de até 2% (dois por cento) e juros de 1% (um por cento) ao mês sobre o valor em atraso.
2.3. Os valores de mensalidade poderão ser reajustados anualmente mediante aviso prévio mínimo de 30 (trinta) dias, utilizando-se como referência o IPCA (IBGE).

CLÁUSULA 3ª — DA RENOVAÇÃO AUTOMÁTICA (EM DESTAQUE — ART. 54, § 4º DO CDC)
3.1. ATENÇÃO: CASO A OPÇÃO DE RENOVAÇÃO AUTOMÁTICA ESTEJA ATIVADA NO PLANO, A ACADEMIA NOTIFICARÁ O(A) ALUNO(A) PREVIAMENTE ANTES DO TÉRMINO DO CICLO. O(A) ALUNO(A) PODERÁ DESATIVAR A RENOVAÇÃO A QUALQUER MOMENTO, SEM ÔNUS, ANTES DA DATA DE COBRANÇA.

CLÁUSULA 4ª — DO CANCELAMENTO, ARREPENDIMENTO E RESCISÃO
4.1. Direito de Arrependimento (art. 49 do CDC): Caso a matrícula tenha sido realizada fora do estabelecimento físico (via internet/WhatsApp), o(a) ALUNO(A) poderá desistir no prazo de 7 (sete) dias corridos, com restituição integral dos valores pagos.
4.2. Cancelamento de Planos Mensais: Pode ser solicitado a qualquer momento, sem multa, produzindo efeitos para o ciclo seguinte (respeitando aviso prévio de até 15 dias antes da próxima cobrança).
4.3. Planos com Fidelidade (Trimestral, Semestral ou Anual): Em caso de rescisão antecipada imotivada por iniciativa do(a) ALUNO(A), poderá incidir multa proporcional limitada ao máximo de 10% (dez por cento) sobre o saldo das parcelas vincendas, em conformidade com o art. 51 do CDC e jurisprudência do STJ.
4.4. O cancelamento poderá ser solicitado presencialmente na recepção ou pelos mesmos canais digitais utilizados na contratação (Decreto nº 11.034/2022).

CLÁUSULA 5ª — DA APTIDÃO FÍSICA, ANAMNESE E QUESTIONÁRIO PAR-Q
5.1. O(A) ALUNO(A) declara estar ciente de que a prática de exercícios físicos exige boas condições de saúde, comprometendo-se a preencher com veracidade a Anamnese / Questionário PAR-Q no aplicativo e a apresentar atestado médico quando solicitado ou sempre que houver condição clínica pré-existente.
5.2. A ACADEMIA não se responsabiliza por intercorrências decorrentes de omissão de informações médicas ou descumprimento das orientações técnicas dos professores.

CLÁUSULA 6ª — CONSENTIMENTO EXPRESSO LGPD — DADOS PESSOAIS E DE SAÚDE (LEI Nº 13.709/2018)
6.1. Nos termos dos arts. 5º, II, 7º e 11 da LGPD, o(a) ALUNO(A) autoriza expressamente a ACADEMIA a coletar e tratar seus dados cadastrais (nome, CPF, endereço, foto) e dados pessoais sensíveis de saúde (anamnese, peso, medidas corporais, histórico de lesões e frequência de check-in) exclusivamente para:
a) Prescrição segura e acompanhamento de treinos;
b) Controle de acesso e gestão financeira da matrícula;
c) Cumprimento de obrigações legais e regulatórias.
6.2. O(A) ALUNO(A) poderá, a qualquer momento, solicitar acesso, correção ou eliminação de seus dados pessoais após o encerramento do vínculo, ressalvadas as hipóteses legais de guarda.

CLÁUSULA 7ª — DISPOSIÇÕES GERAIS E FORO
7.1. Este contrato é válido em formato físico ou eletrônico (Lei nº 14.063/2020).
7.2. Fica eleito o foro do domicílio do(a) ALUNO(A) consumidor(a) para dirimir quaisquer questões decorrentes deste contrato, nos termos do art. 101, I, do Código de Defesa do Consumidor.

Local e data: {{DATA_HOJE}}.`;

export const DEFAULT_RECEIPT_LAYOUT: ReceiptLayoutConfig = {
  preset: 'classic',
  accentColor: '#FF6B00',
  orderTitle: 'PEDIDO / FATURA DE COBRANÇA',
  receiptTitle: 'COMPROVANTE DE PAGAMENTO',
  showLogo: true,
  showCnpjAddress: true,
  showPixCode: true,
  showSignatureLine: true,
  footerNote: 'Documento gerado eletronicamente • Obrigado pela preferência!',
};

export const DEFAULT_DOCUMENT_TEMPLATES: DocumentTemplatesConfig = {
  receiptLayout: DEFAULT_RECEIPT_LAYOUT,
  devCompanyName: 'CrossTraining Coach Tecnologia',
  devDocument: '00.000.000/0001-00',
  devAddress: 'Endereço Comercial do Desenvolvedor',
  devCity: 'São Paulo/SP',
  devEmail: 'contato@crosstrainingcoach.com.br',
  saasContractTitle: 'Contrato de Licenciamento SaaS (Desenvolvedor ↔ Academia)',
  saasContractBody: DEFAULT_SAAS_CONTRACT_BODY,
  studentContractTitle: 'Contrato de Prestação de Serviços (Academia ↔ Aluno)',
  studentContractBody: DEFAULT_STUDENT_CONTRACT_BODY,
};

export function fillContractVariables(
  template: string,
  variables: Record<string, string | number | undefined | null>
): string {
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key: string) => {
    const val = variables[key];
    if (val === undefined || val === null || String(val).trim() === '') {
      return '__________________________';
    }
    return String(val);
  });
}

export interface PrintableReceiptData {
  kind: 'order' | 'receipt';
  documentNumber: string;
  issueDateBR: string;
  dueDateBR?: string;
  paidAtBR?: string;
  statusLabel: string;
  isPaid: boolean;
  issuerName: string;
  issuerDocument?: string;
  issuerAddress?: string;
  issuerLogoUrl?: string;
  customerName: string;
  customerDocument?: string;
  customerExtra?: string;
  items: { description: string; qty: number; unitPriceBRL: number; totalBRL: number }[];
  totalBRL: number;
  paymentMethod?: string;
  pixCode?: string;
  qrDataUrl?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function brl(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function buildReceiptHtml(
  data: PrintableReceiptData,
  layout: ReceiptLayoutConfig
): string {
  const title = data.kind === 'receipt' ? layout.receiptTitle : layout.orderTitle;
  const accent = layout.accentColor || '#FF6B00';
  const isThermal = layout.preset === 'thermal_80mm';
  const isDark = layout.preset === 'modern_dark';
  const isMinimal = layout.preset === 'minimal';

  const pageWidth = isThermal ? '80mm' : '210mm';
  const containerMax = isThermal ? '302px' : '740px';
  const bodyBg = isDark ? '#0B0B0D' : '#F4F4F5';
  const cardBg = isDark ? '#141418' : '#FFFFFF';
  const textColor = isDark ? '#F5F5F5' : '#111827';
  const mutedColor = isDark ? '#A1A1AA' : '#52525B';
  const borderColor = isDark ? '#27272A' : '#E4E4E7';

  const rowsHtml = data.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 6px;border-bottom:1px solid ${borderColor};">${escapeHtml(item.description)}</td>
        <td style="padding:8px 6px;border-bottom:1px solid ${borderColor};text-align:center;">${item.qty}</td>
        <td style="padding:8px 6px;border-bottom:1px solid ${borderColor};text-align:right;font-weight:700;">${escapeHtml(brl(item.totalBRL))}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)} #${escapeHtml(data.documentNumber)}</title>
<style>
  @page { size: ${isThermal ? '80mm auto' : 'A4'}; margin: ${isThermal ? '4mm' : '12mm'}; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: ${isThermal ? '8px' : '24px 12px'};
    background: ${bodyBg};
    color: ${textColor};
    font-family: ${isThermal ? "'Courier New', monospace" : "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"};
    font-size: ${isThermal ? '11px' : '13px'};
    line-height: 1.45;
  }
  .sheet {
    max-width: ${containerMax};
    margin: 0 auto;
    background: ${cardBg};
    border: ${isMinimal ? 'none' : `1px solid ${borderColor}`};
    border-radius: ${isThermal ? '4px' : '16px'};
    overflow: hidden;
    box-shadow: ${isThermal ? 'none' : '0 10px 30px rgba(0,0,0,0.08)'};
  }
  .header {
    padding: ${isThermal ? '12px' : '22px 26px'};
    ${isDark ? `background: linear-gradient(135deg, #000000 0%, #1C1917 100%); border-bottom: 3px solid ${accent};` : isMinimal ? `border-bottom: 1px solid ${borderColor};` : `border-top: 6px solid ${accent}; border-bottom: 1px solid ${borderColor};`}
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .badge {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    background: ${data.isPaid ? '#10B98122' : `${accent}22`};
    color: ${data.isPaid ? '#059669' : accent};
    border: 1px solid ${data.isPaid ? '#10B98166' : `${accent}66`};
  }
  .section { padding: ${isThermal ? '10px 12px' : '18px 26px'}; }
  .grid2 { display: grid; grid-template-columns: ${isThermal ? '1fr' : '1fr 1fr'}; gap: 12px; }
  .box { padding: 10px 12px; border-radius: 10px; border: 1px solid ${borderColor}; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { text-align: left; font-size: 10px; text-transform: uppercase; color: ${mutedColor}; padding: 6px; border-bottom: 2px solid ${borderColor}; }
  .total-row { display: flex; justify-content: space-between; align-items: center; padding: 12px; margin-top: 10px; border-radius: 12px; background: ${accent}15; border: 1px solid ${accent}44; }
  .no-print { text-align: center; margin-bottom: 14px; }
  .btn-print { background: ${accent}; color: #000; border: none; padding: 10px 20px; border-radius: 10px; font-weight: 800; font-size: 13px; cursor: pointer; }
  @media print {
    body { background: #FFF; padding: 0; }
    .no-print { display: none !important; }
    .sheet { box-shadow: none; max-width: ${pageWidth}; border-radius: 0; }
  }
</style>
</head>
<body>
  <div class="no-print">
    <button class="btn-print" onclick="window.print()">Imprimir / Salvar em PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div style="display:flex;align-items:center;gap:12px;">
        ${layout.showLogo && data.issuerLogoUrl ? `<img src="${data.issuerLogoUrl}" alt="Logo" style="width:${isThermal ? '36px' : '48px'};height:${isThermal ? '36px' : '48px'};border-radius:10px;object-fit:cover;" />` : ''}
        <div>
          <div style="font-size:${isThermal ? '13px' : '18px'};font-weight:900;letter-spacing:-0.02em;">${escapeHtml(data.issuerName)}</div>
          ${layout.showCnpjAddress && data.issuerDocument ? `<div style="font-size:11px;color:${mutedColor};">CNPJ/CPF: ${escapeHtml(data.issuerDocument)}</div>` : ''}
          ${layout.showCnpjAddress && data.issuerAddress ? `<div style="font-size:11px;color:${mutedColor};">${escapeHtml(data.issuerAddress)}</div>` : ''}
        </div>
      </div>
      <div style="text-align:${isThermal ? 'left' : 'right'};">
        <div style="font-size:11px;font-weight:800;color:${accent};letter-spacing:0.06em;">${escapeHtml(title)}</div>
        <div style="font-size:11px;color:${mutedColor};">Nº ${escapeHtml(data.documentNumber)}</div>
        <div style="margin-top:4px;"><span class="badge">${escapeHtml(data.statusLabel)}</span></div>
      </div>
    </div>

    <div class="section">
      <div class="grid2">
        <div class="box">
          <div style="font-size:10px;font-weight:800;text-transform:uppercase;color:${mutedColor};">Cliente / Sacado</div>
          <div style="font-weight:800;margin-top:2px;">${escapeHtml(data.customerName)}</div>
          ${data.customerDocument ? `<div style="font-size:11px;color:${mutedColor};">Doc.: ${escapeHtml(data.customerDocument)}</div>` : ''}
          ${data.customerExtra ? `<div style="font-size:11px;color:${mutedColor};">${escapeHtml(data.customerExtra)}</div>` : ''}
        </div>
        <div class="box">
          <div style="font-size:10px;font-weight:800;text-transform:uppercase;color:${mutedColor};">Datas e Pagamento</div>
          <div style="font-size:11px;margin-top:2px;">Emissão: <strong>${escapeHtml(data.issueDateBR)}</strong></div>
          ${data.dueDateBR ? `<div style="font-size:11px;">Vencimento: <strong>${escapeHtml(data.dueDateBR)}</strong></div>` : ''}
          ${data.paidAtBR ? `<div style="font-size:11px;color:#059669;">Pago em: <strong>${escapeHtml(data.paidAtBR)}</strong></div>` : ''}
          ${data.paymentMethod ? `<div style="font-size:11px;">Forma: <strong>${escapeHtml(data.paymentMethod)}</strong></div>` : ''}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Descrição</th>
            <th style="text-align:center;">Qtd</th>
            <th style="text-align:right;">Valor</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      <div class="total-row">
        <span style="font-weight:800;text-transform:uppercase;font-size:11px;">Total</span>
        <span style="font-size:${isThermal ? '15px' : '20px'};font-weight:900;color:${accent};">${escapeHtml(brl(data.totalBRL))}</span>
      </div>

      ${layout.showPixCode && data.pixCode && !data.isPaid ? `
      <div class="box" style="margin-top:14px;text-align:center;">
        <div style="font-size:10px;font-weight:800;text-transform:uppercase;color:${accent};margin-bottom:6px;">Pagamento via PIX</div>
        ${data.qrDataUrl ? `<img src="${data.qrDataUrl}" alt="QR Code Pix" style="width:140px;height:140px;background:#FFF;padding:6px;border-radius:8px;margin-bottom:6px;" />` : ''}
        <div style="font-family:monospace;font-size:9px;word-break:break-all;color:${mutedColor};">${escapeHtml(data.pixCode)}</div>
      </div>` : ''}

      ${layout.showSignatureLine ? `
      <div style="margin-top:26px;padding-top:10px;display:flex;justify-content:space-between;gap:20px;">
        <div style="flex:1;border-top:1px solid ${mutedColor};padding-top:4px;text-align:center;font-size:10px;color:${mutedColor};">${escapeHtml(data.issuerName)}</div>
        ${!isThermal ? `<div style="flex:1;border-top:1px solid ${mutedColor};padding-top:4px;text-align:center;font-size:10px;color:${mutedColor};">${escapeHtml(data.customerName)}</div>` : ''}
      </div>` : ''}

      ${layout.footerNote ? `<p style="margin-top:16px;text-align:center;font-size:10px;color:${mutedColor};">${escapeHtml(layout.footerNote)}</p>` : ''}
    </div>
  </div>
</body>
</html>`;
}

export function buildContractHtml(params: {
  title: string;
  bodyText: string;
  partyALabel: string;
  partyBLabel: string;
  accentColor: string;
  logoUrl?: string;
}): string {
  const accent = params.accentColor || '#FF6B00';
  const paragraphs = params.bodyText
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return '<div style="height:8px;"></div>';
      const isHeading =
        trimmed.startsWith('CLÁUSULA ') ||
        trimmed.startsWith('CONTRATO DE ') ||
        trimmed === 'IDENTIFICAÇÃO DAS PARTES';
      if (isHeading) {
        return `<h3 style="margin:14px 0 6px;font-size:12px;font-weight:900;color:#111827;border-left:3px solid ${accent};padding-left:8px;">${escapeHtml(trimmed)}</h3>`;
      }
      return `<p style="margin:4px 0;text-align:justify;">${escapeHtml(trimmed)}</p>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(params.title)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  body {
    margin: 0;
    padding: 24px 12px;
    background: #F4F4F5;
    color: #1F2937;
    font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 12px;
    line-height: 1.55;
  }
  .doc {
    max-width: 780px;
    margin: 0 auto;
    background: #FFFFFF;
    padding: 32px 36px;
    border-radius: 14px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.08);
    border-top: 6px solid ${accent};
  }
  .no-print { text-align: center; margin-bottom: 14px; }
  .btn { background: ${accent}; color: #000; border: none; padding: 10px 22px; border-radius: 10px; font-weight: 800; font-size: 13px; cursor: pointer; }
  @media print {
    body { background: #FFF; padding: 0; }
    .no-print { display: none !important; }
    .doc { box-shadow: none; padding: 0; border-radius: 0; border-top: none; }
  }
</style>
</head>
<body>
  <div class="no-print">
    <button class="btn" onclick="window.print()">Imprimir / Salvar Contrato em PDF</button>
  </div>
  <div class="doc">
    <div style="display:flex;align-items:center;gap:12px;padding-bottom:14px;margin-bottom:16px;border-bottom:1px solid #E5E7EB;">
      ${params.logoUrl ? `<img src="${params.logoUrl}" alt="Logo" style="width:44px;height:44px;border-radius:10px;object-fit:cover;" />` : ''}
      <div>
        <div style="font-size:15px;font-weight:900;color:#111827;">${escapeHtml(params.title)}</div>
        <div style="font-size:10px;color:#6B7280;">Instrumento Particular • Validade Jurídica Física e Eletrônica (Lei nº 14.063/2020)</div>
      </div>
    </div>

    ${paragraphs}

    <div style="margin-top:40px;display:grid;grid-template-columns:1fr 1fr;gap:32px;page-break-inside:avoid;">
      <div style="border-top:1px solid #374151;padding-top:6px;text-align:center;">
        <strong style="font-size:11px;">${escapeHtml(params.partyALabel)}</strong>
        <div style="font-size:10px;color:#6B7280;">Assinatura / Aceite Eletrônico</div>
      </div>
      <div style="border-top:1px solid #374151;padding-top:6px;text-align:center;">
        <strong style="font-size:11px;">${escapeHtml(params.partyBLabel)}</strong>
        <div style="font-size:10px;color:#6B7280;">Assinatura / Aceite Eletrônico</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function openPrintableHtml(html: string): void {
  const win = window.open('', '_blank');
  if (!win) {
    // Fallback if popup blocked: download as HTML file
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `documento-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}
