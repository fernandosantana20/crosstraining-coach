import {
  BillingCharge,
  BillingCycle,
  MembershipPlan,
  MembershipStatus,
  PaymentMethod,
  StudentMembership,
} from '../types';

export const DEFAULT_MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'semanal',
    name: 'Semanal',
    billingCycle: 'semanal',
    intervalDays: 7,
    recurrenceLabel: 'A cada 7 dias',
    priceBRL: 49.9,
    description: 'Cobrança única recorrente a cada semana (7 dias).',
    active: true,
  },
  {
    id: 'mensal',
    name: 'Mensal',
    billingCycle: 'mensal',
    intervalDays: 30,
    intervalMonths: 1,
    recurrenceLabel: 'A cada 30 dias',
    priceBRL: 149.9,
    description: 'Cobrança única recorrente a cada 30 dias (1 mês).',
    active: true,
  },
  {
    id: 'bimestral',
    name: 'Bimestral',
    billingCycle: 'bimestral',
    intervalMonths: 2,
    recurrenceLabel: 'A cada 2 meses',
    priceBRL: 279.9,
    description: 'Cobrança única a cada 2 meses (não gera cobrança mensal).',
    active: true,
  },
  {
    id: 'trimestral',
    name: 'Trimestral',
    billingCycle: 'trimestral',
    intervalMonths: 3,
    recurrenceLabel: 'A cada 3 meses',
    priceBRL: 399.9,
    description: 'Cobrança única a cada 3 meses (não gera cobrança mensal).',
    active: true,
  },
  {
    id: 'semestral',
    name: 'Semestral',
    billingCycle: 'semestral',
    intervalMonths: 6,
    recurrenceLabel: 'A cada 6 meses',
    priceBRL: 749.9,
    description: 'Cobrança única a cada 6 meses (não gera cobrança mensal).',
    active: true,
  },
  {
    id: 'anual',
    name: 'Anual',
    billingCycle: 'anual',
    intervalMonths: 12,
    recurrenceLabel: 'A cada 12 meses',
    priceBRL: 1399.9,
    description: 'Cobrança única a cada 12 meses (não gera cobrança mensal).',
    active: true,
  },
];

export const BILLING_CYCLE_ORDER: BillingCycle[] = [
  'semanal',
  'mensal',
  'bimestral',
  'trimestral',
  'semestral',
  'anual',
];

/**
 * Adds exactly one billing cycle to a given date:
 * - semanal: +7 days
 * - mensal: +30 days
 * - bimestral: +2 months
 * - trimestral: +3 months
 * - semestral: +6 months
 * - anual: +12 months
 */
export function addBillingCycle(fromDate: Date, cycle: BillingCycle): Date {
  const next = new Date(fromDate.getTime());
  switch (cycle) {
    case 'semanal':
      next.setDate(next.getDate() + 7);
      return next;
    case 'mensal':
      next.setDate(next.getDate() + 30);
      return next;
    case 'bimestral':
      next.setMonth(next.getMonth() + 2);
      return next;
    case 'trimestral':
      next.setMonth(next.getMonth() + 3);
      return next;
    case 'semestral':
      next.setMonth(next.getMonth() + 6);
      return next;
    case 'anual':
      next.setMonth(next.getMonth() + 12);
      return next;
  }
}

export function getPlanById(
  plans: MembershipPlan[],
  planId: BillingCycle
): MembershipPlan {
  return (
    plans.find((p) => p.id === planId) ||
    DEFAULT_MEMBERSHIP_PLANS.find((p) => p.id === planId) ||
    DEFAULT_MEMBERSHIP_PLANS[1]
  );
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatDateBR(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR');
}

export function generateEnrollmentCode(seed?: number): string {
  const year = new Date().getFullYear();
  const num = seed ?? Math.floor(100 + Math.random() * 900);
  return `MAT-${year}-${String(num).padStart(3, '0')}`;
}

export function computeMembershipStatus(
  membership: StudentMembership,
  now: Date = new Date()
): MembershipStatus {
  if (membership.status === 'cancelada' || membership.status === 'trancada') {
    return membership.status;
  }
  const hasOverdue = membership.charges.some(
    (c) =>
      c.status === 'atrasado' ||
      (c.status === 'pendente' && new Date(c.dueDateISO).getTime() < now.getTime() - 86400000)
  );
  if (hasOverdue) return 'atrasada';
  const hasPending = membership.charges.some((c) => c.status === 'pendente');
  if (hasPending) return 'pendente';
  return 'ativa';
}

export function createInitialMembership(params: {
  studentId: string;
  plan: MembershipPlan;
  customPriceBRL?: number;
  startDateISO?: string;
  paymentMethod?: PaymentMethod;
  autoRenew?: boolean;
  paidImmediately?: boolean;
  enrollmentCode?: string;
}): StudentMembership {
  const startDate = params.startDateISO ? new Date(params.startDateISO) : new Date();
  const nextDate = addBillingCycle(startDate, params.plan.billingCycle);
  const amountBRL =
    params.customPriceBRL !== undefined && params.customPriceBRL > 0
      ? params.customPriceBRL
      : params.plan.priceBRL;
  const paymentMethod = params.paymentMethod || 'PIX';
  const paid = params.paidImmediately ?? true;

  const firstCharge: BillingCharge = {
    id: `chg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    studentId: params.studentId,
    planId: params.plan.billingCycle,
    planName: params.plan.name,
    amountBRL,
    cycleLabel: `${params.plan.name} (${params.plan.recurrenceLabel})`,
    periodStartISO: startDate.toISOString(),
    periodEndISO: nextDate.toISOString(),
    dueDateISO: startDate.toISOString(),
    status: paid ? 'pago' : 'pendente',
    paidAtISO: paid ? startDate.toISOString() : undefined,
    paymentMethod,
  };

  return {
    enrollmentCode: params.enrollmentCode || generateEnrollmentCode(),
    planId: params.plan.billingCycle,
    priceBRL: amountBRL,
    startDateISO: startDate.toISOString(),
    nextBillingDateISO: nextDate.toISOString(),
    status: paid ? 'ativa' : 'pendente',
    autoRenew: params.autoRenew ?? true,
    paymentMethod,
    charges: [firstCharge],
  };
}

/**
 * Generates the next single recurring charge for the student's full billing cycle
 * (e.g., +7 days for semanal, +30 days for mensal, +3 months for trimestral, +12 months for anual).
 */
export function generateNextCycleCharge(
  studentId: string,
  membership: StudentMembership,
  plan: MembershipPlan
): StudentMembership {
  const periodStart = new Date(membership.nextBillingDateISO);
  const periodEnd = addBillingCycle(periodStart, plan.billingCycle);
  const amountBRL = membership.priceBRL > 0 ? membership.priceBRL : plan.priceBRL;

  const nextCharge: BillingCharge = {
    id: `chg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    studentId,
    planId: plan.billingCycle,
    planName: plan.name,
    amountBRL,
    cycleLabel: `${plan.name} (${plan.recurrenceLabel})`,
    periodStartISO: periodStart.toISOString(),
    periodEndISO: periodEnd.toISOString(),
    dueDateISO: periodStart.toISOString(),
    status: 'pendente',
    paymentMethod: membership.paymentMethod,
  };

  const updated: StudentMembership = {
    ...membership,
    nextBillingDateISO: periodEnd.toISOString(),
    charges: [nextCharge, ...membership.charges],
  };

  return {
    ...updated,
    status: computeMembershipStatus(updated),
  };
}

/**
 * Automatically updates overdue statuses and generates the next cycle charge
 * if autoRenew is enabled and the current cycle has ended.
 */
export function reconcileMembershipCycles(
  studentId: string,
  membership: StudentMembership,
  plans: MembershipPlan[],
  now: Date = new Date()
): StudentMembership {
  const plan = getPlanById(plans, membership.planId);
  let next: StudentMembership = {
    ...membership,
    charges: membership.charges.map((c) => {
      if (
        c.status === 'pendente' &&
        new Date(c.dueDateISO).getTime() < now.getTime() - 86400000
      ) {
        return { ...c, status: 'atrasado' as const };
      }
      return c;
    }),
  };

  if (
    next.autoRenew &&
    next.status !== 'cancelada' &&
    next.status !== 'trancada'
  ) {
    // Generate at most 2 catch-up cycles to avoid runaway loops on old dates
    let safety = 0;
    while (
      new Date(next.nextBillingDateISO).getTime() <= now.getTime() &&
      safety < 2
    ) {
      next = generateNextCycleCharge(studentId, next, plan);
      safety += 1;
    }
  }

  return {
    ...next,
    status: computeMembershipStatus(next, now),
  };
}

/**
 * Estimates monthly equivalent revenue (MRR) for reporting purposes only
 * (never splits actual billing charges).
 */
export function getMonthlyEquivalentBRL(priceBRL: number, cycle: BillingCycle): number {
  switch (cycle) {
    case 'semanal':
      return priceBRL * 4.33;
    case 'mensal':
      return priceBRL;
    case 'bimestral':
      return priceBRL / 2;
    case 'trimestral':
      return priceBRL / 3;
    case 'semestral':
      return priceBRL / 6;
    case 'anual':
      return priceBRL / 12;
  }
}
