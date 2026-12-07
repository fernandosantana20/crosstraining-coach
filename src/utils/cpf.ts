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

/**
 * Checks whether the CPF has all 11 numeric digits.
 */
export function isCompleteCPF(raw: string): boolean {
  return raw.replace(/\D/g, '').length === 11;
}
