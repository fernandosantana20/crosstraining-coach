import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search, CheckCircle2, Hash } from 'lucide-react';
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

function splitAddressAndNumber(full: string): { base: string; number: string } {
  const trimmed = (full || '').trim();
  if (!trimmed) return { base: '', number: '' };

  const dashIdx = trimmed.indexOf(' — ');
  const firstSegment = dashIdx >= 0 ? trimmed.slice(0, dashIdx) : trimmed;
  const restSegment = dashIdx >= 0 ? trimmed.slice(dashIdx) : '';

  const match = firstSegment.match(/^(.+?),\s*(?:n[º°o.]?\s*)?(\d+[A-Za-z0-9\-/\s]*|s\/n)$/i);
  if (match) {
    const street = match[1].trim();
    const num = match[2].trim();
    return {
      base: `${street}${restSegment}`,
      number: num,
    };
  }

  return { base: trimmed, number: '' };
}

function composeAddress(base: string, houseNumber: string): string {
  const cleanBase = base.trim();
  const cleanNum = houseNumber.trim();
  if (!cleanNum) return cleanBase;
  if (!cleanBase) return `Nº ${cleanNum}`;

  const dashIdx = cleanBase.indexOf(' — ');
  if (dashIdx >= 0) {
    const street = cleanBase.slice(0, dashIdx).trim();
    const rest = cleanBase.slice(dashIdx);
    return `${street}, ${cleanNum}${rest}`;
  }
  return `${cleanBase}, ${cleanNum}`;
}

export const AddressWithCepField: React.FC<AddressWithCepFieldProps> = ({
  address,
  onChangeAddress,
  cep,
  onChangeCep,
  addressLabel = 'Rua, Bairro e Cidade/UF',
  compact = false,
}) => {
  const initial = splitAddressAndNumber(address);
  const [localCep, setLocalCep] = useState(cep || '');
  const [baseAddress, setBaseAddress] = useState(initial.base);
  const [houseNumber, setHouseNumber] = useState(initial.number);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const lastFetchedRef = useRef<string>('');
  const lastEmittedRef = useRef<string>(address);
  const numberInputRef = useRef<HTMLInputElement | null>(null);

  // Sync if parent resets or replaces the address externally (e.g. form reset after submit)
  useEffect(() => {
    if (address !== lastEmittedRef.current) {
      const parsed = splitAddressAndNumber(address);
      setBaseAddress(parsed.base);
      setHouseNumber(parsed.number);
      lastEmittedRef.current = address;
      if (!address) {
        if (cep === undefined) setLocalCep('');
        lastFetchedRef.current = '';
        setStatusMsg(null);
      }
    }
  }, [address, cep]);

  const emitCombined = (nextBase: string, nextNum: string) => {
    const combined = composeAddress(nextBase, nextNum);
    lastEmittedRef.current = combined;
    onChangeAddress(combined);
  };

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
      setBaseAddress(result.formattedAddress);
      emitCombined(result.formattedAddress, houseNumber);
      setStatusMsg({
        kind: 'ok',
        text: `${result.city}/${result.state} encontrado! Agora digite o número da residência.`,
      });
      setTimeout(() => numberInputRef.current?.focus(), 60);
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

  const handleBaseChange = (val: string) => {
    setBaseAddress(val);
    emitCombined(val, houseNumber);
  };

  const handleNumberChange = (val: string) => {
    setHouseNumber(val);
    emitCombined(baseAddress, val);
  };

  const labelCls = compact
    ? 'text-[10px] font-bold text-neutral-400 block'
    : 'text-[11px] font-bold text-neutral-400 block';
  const inputCls = compact
    ? 'w-full px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-orange-500'
    : 'w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-orange-500';

  return (
    <div className="space-y-2">
      {/* Row 1: CEP + Número */}
      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-7 sm:col-span-6">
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

        <div className="col-span-5 sm:col-span-6">
          <label className={labelCls}>Número</label>
          <div className="mt-0.5 relative">
            <Hash className="w-3.5 h-3.5 text-orange-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={numberInputRef}
              type="text"
              value={houseNumber}
              onChange={(e) => handleNumberChange(e.target.value)}
              placeholder="Ex: 120 ou S/N"
              className={`${inputCls} pl-8`}
            />
          </div>
        </div>
      </div>

      {/* Row 2: Rua, Bairro e Cidade/UF */}
      <div>
        <label className={labelCls}>{addressLabel}</label>
        <input
          type="text"
          value={baseAddress}
          onChange={(e) => handleBaseChange(e.target.value)}
          placeholder="Rua — Bairro — Cidade/UF"
          className={`mt-0.5 ${inputCls}`}
        />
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
