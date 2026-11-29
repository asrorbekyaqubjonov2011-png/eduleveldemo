import type { VIPPlan } from '../types';
import { VIP_TIER_RANK } from './vipAccess';

export function validateVipPlans(input: unknown): { ok: true; plans: VIPPlan[] } | { ok: false; message: string } {
  if (!Array.isArray(input) || input.length < 1 || input.length > 12) {
    return { ok: false, message: 'Kamida 1 ta, ko‘pi bilan 12 ta VIP tarif bo‘lishi kerak.' };
  }
  const ids = new Set<string>();
  const plans: VIPPlan[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, message: 'Tarif ma’lumoti noto‘g‘ri.' };
    const plan = raw as Record<string, unknown>;
    const id = typeof plan.id === 'string' ? plan.id.trim() : '';
    if (id === 'none' || !Object.hasOwn(VIP_TIER_RANK, id)) {
      return { ok: false, message: `Tarif IDsi kirish huquqi tizimida mavjud emas: ${id || 'bo‘sh'}.` };
    }
    if (ids.has(id)) return { ok: false, message: `Tarif IDsi takrorlangan: ${id}.` };
    ids.add(id);
    const name = typeof plan.name === 'string' ? plan.name.trim() : '';
    if (!name || name.length > 120) return { ok: false, message: `${id}: tarif nomi 1–120 belgidan iborat bo‘lishi kerak.` };
    if (!Number.isSafeInteger(plan.priceMonthly) || Number(plan.priceMonthly) < 0 || Number(plan.priceMonthly) > 1_000_000_000) {
      return { ok: false, message: `${id}: narx 0–1 000 000 000 so‘m oralig‘ida butun son bo‘lishi kerak.` };
    }
    if (id !== 'free' && Number(plan.priceMonthly) === 0) {
      return { ok: false, message: `${id}: pullik tarif narxi 0 bo‘lishi mumkin emas.` };
    }
    if (!Number.isSafeInteger(plan.durationDays) || Number(plan.durationDays) < 1 || Number(plan.durationDays) > 3650) {
      return { ok: false, message: `${id}: muddat 1–3650 kun oralig‘ida bo‘lishi kerak.` };
    }
    if (typeof plan.description !== 'string' || plan.description.length > 2000) {
      return { ok: false, message: `${id}: tavsif 2000 belgidan oshmasligi kerak.` };
    }
    if (!Array.isArray(plan.features) || plan.features.length > 50 || plan.features.some((feature) => typeof feature !== 'string' || !feature.trim() || feature.length > 200)) {
      return { ok: false, message: `${id}: imtiyozlar matni noto‘g‘ri yoki juda uzun.` };
    }
    if (typeof plan.hasAI !== 'boolean' || !Number.isSafeInteger(plan.aiDailyLimit) || Number(plan.aiDailyLimit) < 0 || Number(plan.aiDailyLimit) > 10000) {
      return { ok: false, message: `${id}: AI limiti yoki holati noto‘g‘ri.` };
    }
    if (plan.bookAllowanceCount !== undefined && (!Number.isSafeInteger(plan.bookAllowanceCount) || Number(plan.bookAllowanceCount) < 0 || Number(plan.bookAllowanceCount) > 10000)) {
      return { ok: false, message: `${id}: kitob limiti noto‘g‘ri.` };
    }
    if (plan.badge !== undefined && (typeof plan.badge !== 'string' || plan.badge.length > 80)) {
      return { ok: false, message: `${id}: yorliq noto‘g‘ri.` };
    }
    if (plan.isPopular !== undefined && typeof plan.isPopular !== 'boolean') {
      return { ok: false, message: `${id}: tavsiya holati noto‘g‘ri.` };
    }
    plans.push({
      id, name,
      priceMonthly: Number(plan.priceMonthly),
      durationDays: Number(plan.durationDays),
      description: plan.description,
      features: plan.features.map((feature: string) => feature.trim()),
      hasAI: plan.hasAI,
      aiDailyLimit: Number(plan.aiDailyLimit),
      ...(plan.bookAllowanceCount === undefined ? {} : { bookAllowanceCount: Number(plan.bookAllowanceCount) }),
      ...(plan.badge === undefined ? {} : { badge: plan.badge }),
      ...(plan.isPopular === undefined ? {} : { isPopular: plan.isPopular })
    } as VIPPlan);
  }
  return { ok: true, plans };
}
