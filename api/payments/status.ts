/**
 * Vercel Serverless Function: GET /api/payments/status
 * Safe read-only status check for Asaas payment gateway configuration.
 * Never exposes API keys or secrets.
 */
export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const configured = Boolean(process.env.ASAAS_API_KEY);
  const sandbox = process.env.ASAAS_SANDBOX === 'true';
  const webhookProtected = Boolean(process.env.ASAAS_WEBHOOK_TOKEN);

  return res.status(200).json({
    configured,
    mode: configured ? 'asaas' : 'native_pix',
    environment: sandbox ? 'sandbox' : 'production',
    webhookProtected,
    webhookUrl: '/api/payments/webhook',
  });
}
