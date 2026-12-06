/**
 * Banco Central do Brasil — Static/Dynamic PIX BR Code (EMV QRCPS-MPM) payload generator
 * with real CRC16-CCITT (0x1021) checksum. Scannable by any Brazilian bank app.
 */

function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

function stripAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .\-/]/g, '')
    .trim();
}

function crc16CCITT(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export interface PixPayloadParams {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amountBRL: number;
  txId: string;
  description?: string;
}

export function generatePixPayload(params: PixPayloadParams): string {
  const key = params.pixKey.trim();
  if (!key) return '';

  const name = stripAccents(params.merchantName || 'CROSSTRAINING').slice(0, 25).toUpperCase() || 'ACADEMIA';
  const city = stripAccents(params.merchantCity || 'SAO PAULO').slice(0, 15).toUpperCase() || 'BRASIL';
  const txId = (params.txId || 'MATRICULA').replace(/[^a-zA-Z0-9]/g, '').slice(0, 25) || 'MAT001';
  const desc = params.description ? stripAccents(params.description).slice(0, 40) : '';

  const gui = tlv('00', 'br.gov.bcb.pix');
  const keyField = tlv('01', key);
  const descField = desc ? tlv('02', desc) : '';
  const merchantAccount = tlv('26', `${gui}${keyField}${descField}`);

  const amountStr = params.amountBRL > 0 ? params.amountBRL.toFixed(2) : '';

  const body =
    tlv('00', '01') + // Payload Format Indicator
    merchantAccount +
    tlv('52', '0000') + // Merchant Category Code
    tlv('53', '986') + // BRL Currency
    (amountStr ? tlv('54', amountStr) : '') +
    tlv('58', 'BR') +
    tlv('59', name) +
    tlv('60', city) +
    tlv('62', tlv('05', txId)) +
    '6304';

  return `${body}${crc16CCITT(body)}`;
}
