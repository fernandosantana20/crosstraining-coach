/**
 * Formats a CPF string into 000.000.000-00 while typing.
 */
export function formatCPF(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

/** Extracts only numeric digits from a CPF string. */
export function cpfDigits(raw?: string): string {
  return (raw || '').replace(/\D/g, '');
}

/**
 * Checks whether the CPF has all 11 numeric digits.
 */
export function isCompleteCPF(raw: string): boolean {
  return cpfDigits(raw).length === 11;
}

/** Finds an existing user with the same 11-digit CPF (optionally ignoring one record ID during edit). */
export function findBySameCPF<T extends { id: string; cpf?: string }>(
  list: T[],
  rawCpf: string,
  ignoreId?: string
): T | undefined {
  const target = cpfDigits(rawCpf);
  if (target.length !== 11) return undefined;
  return list.find((item) => item.id !== ignoreId && cpfDigits(item.cpf) === target);
}

/** Formats a CNPJ string into 00.000.000/0000-00 while typing. */
export function formatCNPJ(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 14);
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

/** Formats a Brazilian CEP into 00000-000 while typing. */
export function formatCEP(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

/** Formats a Brazilian phone/WhatsApp number into (00) 00000-0000. */
export function formatPhoneBR(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
