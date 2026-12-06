/**
 * Vercel Serverless Function: POST /api/payments/create-charge
 * Supports automatic PIX/Card charge creation via Asaas (ASAAS_API_KEY)
 * or falls back gracefully to native BR Code PIX when no gateway key is configured.
 */

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { studentId, studentName, chargeId, amountBRL, dueDateISO, description } = req.body || {};
  if (!studentId || !chargeId || !amountBRL) {
    return res.status(400).json({ error: 'Missing required fields: studentId, chargeId, amountBRL' });
  }

  const asaasKey = process.env.ASAAS_API_KEY;
  const asaasBase =
    process.env.ASAAS_SANDBOX === 'true'
      ? 'https://sandbox.asaas.com/api/v3'
      : 'https://api.asaas.com/v3';

  if (!asaasKey) {
    return res.status(200).json({
      mode: 'native_pix',
      message: 'Gateway externo não configurado (ASAAS_API_KEY). Usando QR Code PIX BR Code nativo da academia.',
    });
  }

  try {
    // 1. Find or create customer in Asaas
    const customerRes = await fetch(`${asaasBase}/customers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        access_token: asaasKey,
      },
      body: JSON.stringify({
        name: studentName || 'Aluno CrossTraining',
        externalReference: studentId,
      }),
    });
    const customerData = await customerRes.json();
    if (!customerRes.ok) {
      return res.status(502).json({ error: 'Asaas customer error', details: customerData });
    }

    // 2. Create single cycle charge (NO monthly installments — matches exact billing cycle)
    const dueDate = (dueDateISO || new Date().toISOString()).slice(0, 10);
    const payRes = await fetch(`${asaasBase}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        access_token: asaasKey,
      },
      body: JSON.stringify({
        customer: customerData.id,
        billingType: 'PIX',
        value: Number(amountBRL),
        dueDate,
        description: description || `Matrícula CrossTraining — ${chargeId}`,
        externalReference: `${studentId}::${chargeId}`,
      }),
    });
    const payData = await payRes.json();
    if (!payRes.ok) {
      return res.status(502).json({ error: 'Asaas payment error', details: payData });
    }

    // 3. Fetch PIX QR Code
    const qrRes = await fetch(`${asaasBase}/payments/${payData.id}/pixQrCode`, {
      headers: { access_token: asaasKey },
    });
    const qrData = await qrRes.json();

    return res.status(200).json({
      mode: 'asaas',
      paymentId: payData.id,
      invoiceUrl: payData.invoiceUrl,
      pixPayload: qrData.payload || null,
      encodedImage: qrData.encodedImage || null,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Internal payment error' });
  }
}
