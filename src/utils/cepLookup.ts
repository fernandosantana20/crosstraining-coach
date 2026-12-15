export interface CepAddressResult {
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  /** Ready-to-use formatted string: "Rua X — Bairro — Cidade/UF" */
  formattedAddress: string;
}

function buildFormattedAddress(
  street: string,
  neighborhood: string,
  city: string,
  state: string
): string {
  const parts: string[] = [];
  if (street) parts.push(street);
  if (neighborhood) parts.push(neighborhood);
  if (city && state) parts.push(`${city}/${state}`);
  else if (city) parts.push(city);
  return parts.join(' — ');
}

/**
 * Looks up a Brazilian 8-digit CEP using ViaCEP with automatic fallback to BrasilAPI.
 * 100% free, no API key required, CORS-enabled for direct browser usage.
 */
export async function lookupCEP(rawCep: string): Promise<CepAddressResult | null> {
  const digits = rawCep.replace(/\D/g, '');
  if (digits.length !== 8) return null;

  // 1. Primary: ViaCEP
  try {
    const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
    if (res.ok) {
      const data = await res.json();
      if (data && !data.erro && (data.localidade || data.logradouro)) {
        const street = String(data.logradouro || '').trim();
        const neighborhood = String(data.bairro || '').trim();
        const city = String(data.localidade || '').trim();
        const state = String(data.uf || '').trim().toUpperCase();
        return {
          cep: `${digits.slice(0, 5)}-${digits.slice(5)}`,
          street,
          neighborhood,
          city,
          state,
          formattedAddress: buildFormattedAddress(street, neighborhood, city, state),
        };
      }
    }
  } catch {
    // Fall through to BrasilAPI
  }

  // 2. Fallback: BrasilAPI
  try {
    const res = await fetch(`https://brasilapi.com.br/api/cep/v2/${digits}`);
    if (res.ok) {
      const data = await res.json();
      if (data && (data.city || data.street)) {
        const street = String(data.street || '').trim();
        const neighborhood = String(data.neighborhood || '').trim();
        const city = String(data.city || '').trim();
        const state = String(data.state || '').trim().toUpperCase();
        return {
          cep: `${digits.slice(0, 5)}-${digits.slice(5)}`,
          street,
          neighborhood,
          city,
          state,
          formattedAddress: buildFormattedAddress(street, neighborhood, city, state),
        };
      }
    }
  } catch {
    // Both providers failed
  }

  return null;
}
