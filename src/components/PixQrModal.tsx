import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, QrCode, X } from 'lucide-react';
import { PixConfig } from '../types';
import { generatePixPayload } from '../utils/pix';
import { formatBRL, formatDateBR } from '../utils/billing';

interface PixQrModalProps {
  studentName: string;
  enrollmentCode: string;
  cycleLabel: string;
  amountBRL: number;
  dueDateISO: string;
  pixConfig: PixConfig;
  onClose: () => void;
}

export const PixQrModal: React.FC<PixQrModalProps> = ({
  studentName,
  enrollmentCode,
  cycleLabel,
  amountBRL,
  dueDateISO,
  pixConfig,
  onClose,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const payload = generatePixPayload({
    pixKey: pixConfig.pixKey,
    merchantName: pixConfig.merchantName,
    merchantCity: pixConfig.merchantCity,
    amountBRL,
    txId: enrollmentCode,
    description: cycleLabel,
  });

  useEffect(() => {
    if (!payload) return;
    QRCode.toDataURL(payload, {
      width: 240,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [payload]);

  const handleCopy = () => {
    if (!payload) return;
    navigator.clipboard?.writeText(payload).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl bg-neutral-950 border border-orange-500/50 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-900 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <QrCode className="w-4 h-4 text-orange-500" />
              Pagamento PIX — Ciclo Completo
            </h3>
            <p className="text-[11px] text-neutral-400">
              {studentName} • {enrollmentCode}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-center">
          <div>
            <p className="text-xs font-bold text-neutral-400">{cycleLabel}</p>
            <p className="text-2xl font-black text-orange-400 mt-0.5">
              {formatBRL(amountBRL)}
            </p>
            <p className="text-[10px] text-neutral-500">
              Vencimento: {formatDateBR(dueDateISO)} • Chave: {pixConfig.pixKey}
            </p>
          </div>

          {qrDataUrl ? (
            <div className="inline-block p-3 rounded-2xl bg-white shadow-xl">
              <img src={qrDataUrl} alt="QR Code PIX" className="w-48 h-48 mx-auto" />
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-black border border-neutral-800 text-xs text-neutral-400">
              Configure a Chave PIX da academia em Gestão → Planos & Cobranças.
            </div>
          )}

          {payload && (
            <button
              type="button"
              onClick={handleCopy}
              className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-black font-black text-xs flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Código PIX Copiado!' : 'Copiar PIX Copia e Cola'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
