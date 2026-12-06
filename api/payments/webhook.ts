/**
 * Vercel Serverless Function: POST /api/payments/webhook
 * Receives Asaas payment confirmation events (PAYMENT_RECEIVED / PAYMENT_CONFIRMED)
 * and automatically marks the corresponding cycle charge as PAID in Supabase.
 */

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expectedToken = process.env.ASAAS_WEBHOOK_TOKEN;
  if (expectedToken && req.headers['asaas-access-token'] !== expectedToken) {
    return res.status(401).json({ error: 'Invalid webhook token' });
  }

  const event = req.body?.event;
  const payment = req.body?.payment;
  if (!event || !payment) {
    return res.status(400).json({ error: 'Invalid payload' });
  }

  if (event !== 'PAYMENT_RECEIVED' && event !== 'PAYMENT_CONFIRMED') {
    return res.status(200).json({ ignored: true, event });
  }

  const ref = String(payment.externalReference || '');
  const [studentId, chargeId] = ref.split('::');
  if (!studentId || !chargeId) {
    return res.status(200).json({ ignored: true, reason: 'No studentId::chargeId reference' });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !serviceKey) {
    return res.status(500).json({ error: 'Supabase env vars not configured' });
  }

  try {
    const getRes = await fetch(
      `${supabaseUrl}/rest/v1/students?id=eq.${encodeURIComponent(studentId)}&select=id,membership`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    const rows = await getRes.json();
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row?.membership) {
      return res.status(404).json({ error: 'Student membership not found' });
    }

    const membership = row.membership;
    const nowISO = new Date().toISOString();
    const updatedCharges = (membership.charges || []).map((c: any) =>
      c.id === chargeId
        ? { ...c, status: 'pago', paidAtISO: nowISO, paymentMethod: 'PIX' }
        : c
    );
    const hasPending = updatedCharges.some((c: any) => c.status === 'pendente' || c.status === 'atrasado');
    const updatedMembership = {
      ...membership,
      status: hasPending ? 'pendente' : 'ativa',
      charges: updatedCharges,
    };

    await fetch(`${supabaseUrl}/rest/v1/students?id=eq.${encodeURIComponent(studentId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({ membership: updatedMembership, updated_at: nowISO }),
    });

    return res.status(200).json({ ok: true, studentId, chargeId, status: 'pago' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Webhook processing error' });
  }
}
