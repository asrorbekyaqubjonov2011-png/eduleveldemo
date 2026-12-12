import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateVipPlans } from './vipPlans';

const plan = {
  id: 'platinum', name: 'PLATINUM', priceMonthly: 99000, durationDays: 30,
  description: 'Izolyatsiyalangan tarif', features: ['Kurslar'], hasAI: true, aiDailyLimit: 50
};

test('VIP tariff accepts a supported, non-duplicate plan without client-derived minutes', () => {
  const result = validateVipPlans([{ ...plan, aiDailyMinutes: 999999, unknown: 'ignored' }]);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.plans[0].id, 'platinum');
    assert.equal(Object.hasOwn(result.plans[0], 'aiDailyMinutes'), false);
    assert.equal(Object.hasOwn(result.plans[0], 'unknown'), false);
  }
});

test('VIP tariff rejects unsupported or duplicate IDs that would not grant access', () => {
  assert.equal(validateVipPlans([{ ...plan, id: 'super_vip' }]).ok, false);
  assert.equal(validateVipPlans([plan, { ...plan }]).ok, false);
});

test('VIP tariff rejects invalid money, duration, and AI limit before database mutation', () => {
  for (const invalid of [
    { ...plan, priceMonthly: -1 }, { ...plan, priceMonthly: 0 },
    { ...plan, priceMonthly: 1.5 }, { ...plan, durationDays: 0 },
    { ...plan, aiDailyLimit: -1 }, { ...plan, aiDailyLimit: 'free' },
    { ...plan, features: [''] }
  ]) assert.equal(validateVipPlans([invalid]).ok, false);
  assert.equal(validateVipPlans([]).ok, false);
});
