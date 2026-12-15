import React, { useRef, useState } from 'react';
import { Loader2, MapPin, Search, CheckCircle2 } from 'lucide-react';
import { formatCEP } from '../utils/cpf';
import { lookupCEP } from '../utils/cepLookup';

interface AddressWithCepFieldProps {
  /** Current address string (e.g. "Av. Paulista, 100 — Bela Vista — São Paulo/SP") */
  address: string;
  onChangeAddress: (nextAddress: string) => void;
  /** Optional controlled CEP value (e.g. companyProfile.gymZipCode) */
  cep?: string;
  onChangeCep?: (nextCep: string) => void;
  addressLabel?: string;
  compact?: boolean;
}

export const AddressWithCepField: React.FC<AddressWithCepFieldProps> = ({
  address,
  onChangeAddress,
  cep,
  onChangeCep,
  addressLabel = 'Endereço Completo (Rua, Nº, Bairro, Cidade/UF)',
  compact = false,
}) => {
  const [localCep, setLocalCep] = useState(cep || '');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const lastFetchedRef = useRef<string>('');

  const currentCep = cep !== undefined ? cep : localCep;

  const setCepValue = (val: string) => {
    const formatted = formatCEP(val);
    if (onChangeCep) onChangeCep(formatted);
    else setLocalCep(formatted);
    return formatted;
  };

  const runLookup = async (rawCep: string) => {
    const digits = rawCep.replace(/\D/g, '');
    if (digits.length !== 8) {
      setStatusMsg({ kind: 'err', text: 'Informe os 8 dígitos do CEP.' });
      return;
    }
    lastFetchedRef.current = digits;
    setLoading(true);
    setStatusMsg(null);
    const result = await lookupCEP(digits);
    setLoading(false);
    if (result) {
      onChangeAddress(result.formattedAddress);
      setStatusMsg({
        kind: 'ok',
        text: `${result.city}/${result.state} preenchido! Informe o número se desejar.`,
      });
    } else {
      setStatusMsg({ kind: 'err', text: 'CEP não encontrado. Verifique os números.' });
    }
  };

  const handleCepChange = (raw: string) => {
    const formatted = setCepValue(raw);
    setStatusMsg(null);
    const digits = formatted.replace(/\D/g, '');
    if (digits.length === 8 && digits !== lastFetchedRef.current) {
      void runLookup(digits);
    }
  };

  const labelCls = compact
    ? 'text-[10px] font-bold text-neutral-400 block'
    : 'text-[11px] font-bold text-neutral-400 block';
  const inputCls = compact
    ? 'w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-orange-500'
    : 'w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-orange-500';

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div>
          <label className={labelCls}>CEP (busca automática)</label>
          <div className="mt-0.5 flex gap-1.5">
            <div className="relative flex-1 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-orange-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                inputMode="numeric"
                value={currentCep}
                onChange={(e) => handleCepChange(e.target.value)}
                placeholder="00000-000"
                className={`${inputCls} pl-8`}
              />
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={() => void runLookup(currentCep)}
              className="px-2.5 rounded-xl bg-orange-500/15 hover:bg-orange-500 hover:text-black border border-orange-500/40 text-orange-400 text-[10px] font-black flex items-center justify-center shrink-0 transition-colors"
              title="Buscar endereço pelo CEP"
              aria-label="Buscar CEP"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Search className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>{addressLabel}</label>
          <input
            type="text"
            value={address}
            onChange={(e) => onChangeAddress(e.target.value)}
            placeholder="Rua, Nº, Bairro — Cidade/UF"
            className={`mt-0.5 ${inputCls}`}
          />
        </div>
      </div>

      {statusMsg && (
        <p
          className={`text-[10px] font-bold flex items-center gap-1 ${
            statusMsg.kind === 'ok' ? 'text-emerald-400' : 'text-amber-400'
          }`}
        >
          {statusMsg.kind === 'ok' && <CheckCircle2 className="w-3 h-3 shrink-0" />}
          {statusMsg.text}
        </p>
      )}
    </div>
  );
};
