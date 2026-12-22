import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSummary,
  canTransitionOrderStatus,
  computeDemandForecast,
  formatIqd,
  generateSmartPickupSlots,
  getNextOrderStatus,
  haversineDistanceKm,
  normalizeIraqiPhone,
  rankBakeriesSmart,
} from './bakeryLogic';

test('formatIqd formats integer dinars cleanly across languages', () => {
  assert.equal(formatIqd(12500, 'en'), '12,500 IQD');
  assert.equal(formatIqd(2000, 'ar'), '2,000 د.ع');
  assert.equal(formatIqd(4500, 'ku'), '4,500 د.ع');
});

test('normalizeIraqiPhone validates Iraqi mobile formats', () => {
  assert.deepEqual(normalizeIraqiPhone('0770 123 4567'), {
    valid: true,
    normalized: '+9647701234567',
  });
  assert.deepEqual(normalizeIraqiPhone('+9647805551234'), {
    valid: true,
    normalized: '+9647805551234',
  });
  assert.equal(normalizeIraqiPhone('12345').valid, false);
});

test('calculateCartSummary enforces single-bakery rule and computes totals', () => {
  const pickup = calculateCartSummary(
    [
      { productId: 1, bakeryId: 10, unitPriceIqd: 1000, quantity: 3 },
      { productId: 2, bakeryId: 10, unitPriceIqd: 2500, quantity: 1 },
    ],
    'pickup',
    2000,
    5000,
  );
  assert.equal(pickup.subtotalIqd, 5500);
  assert.equal(pickup.deliveryFeeIqd, 0);
  assert.equal(pickup.totalIqd, 5500);
  assert.equal(pickup.singleBakeryValid, true);
  assert.equal(pickup.meetsMinimum, true);

  const deliveryBelowMin = calculateCartSummary(
    [{ productId: 1, bakeryId: 10, unitPriceIqd: 1000, quantity: 2 }],
    'delivery',
    2000,
    5000,
  );
  assert.equal(deliveryBelowMin.deliveryFeeIqd, 2000);
  assert.equal(deliveryBelowMin.totalIqd, 4000);
  assert.equal(deliveryBelowMin.meetsMinimum, false);

  const mixed = calculateCartSummary(
    [
      { productId: 1, bakeryId: 10, unitPriceIqd: 1000, quantity: 1 },
      { productId: 2, bakeryId: 11, unitPriceIqd: 1000, quantity: 1 },
    ],
    'pickup',
    2000,
    0,
  );
  assert.equal(mixed.singleBakeryValid, false);
});

test('haversineDistanceKm computes realistic Baghdad distance', () => {
  const d = haversineDistanceKm(33.3152, 44.3661, 33.3406, 44.4009);
  assert.ok(d > 2 && d < 8);
});

test('generateSmartPickupSlots disables full and past slots and marks optimal ones', () => {
  const slots = generateSmartPickupSlots(
    '06:00-12:00',
    6,
    { '09:00': 3, '09:30': 2 },
    20,
    true,
    8,
  );
  const fullSlot = slots.find((s) => s.value === '09:00');
  const openSlot = slots.find((s) => s.value === '10:00');
  const pastSlot = slots.find((s) => s.value === '06:30');
  assert.equal(fullSlot?.available, false);
  assert.equal(fullSlot?.reasonKey, 'full');
  assert.equal(openSlot?.available, true);
  assert.equal(pastSlot?.available, false);
  assert.equal(pastSlot?.reasonKey, 'closed');
});

test('rankBakeriesSmart prioritizes nearby open high-rated bakeries', () => {
  const ranked = rankBakeriesSmart(
    [
      {
        id: 1,
        lat: 33.316,
        lng: 44.367,
        rating: 4.9,
        prepTimeMin: 14,
        deliveryEnabled: true,
        pickupEnabled: true,
        avgPriceIqd: 1800,
        inStockCount: 8,
        totalProducts: 8,
        status: 'open',
      },
      {
        id: 2,
        lat: 33.42,
        lng: 44.48,
        rating: 4.1,
        prepTimeMin: 35,
        deliveryEnabled: false,
        pickupEnabled: true,
        avgPriceIqd: 4500,
        inStockCount: 3,
        totalProducts: 8,
        status: 'closed',
      },
    ],
    33.3152,
    44.3661,
  );
  assert.equal(ranked[0].bakeryId, 1);
  assert.ok(ranked[0].reasons.includes('closest'));
  assert.ok(ranked[0].reasons.includes('top_rated'));
});

test('computeDemandForecast flags stockout and surplus accurately', () => {
  const result = computeDemandForecast(
    [
      { id: 1, nameAr: 'صمون', nameEn: 'Samoon', nameKu: 'سەموون', stockQty: 5, dailyBaseline: 80 },
      { id: 2, nameAr: 'كيك', nameEn: 'Cake', nameKu: 'کێک', stockQty: 200, dailyBaseline: 20 },
    ],
    { 1: 45, 2: 8 },
    2, // Tuesday (no weekend multiplier)
  );
  assert.equal(result.items[0].status, 'stockout_risk');
  assert.equal(result.items[1].status, 'surplus_risk');
  assert.equal(result.stockoutWarnings, 1);
  assert.equal(result.surplusWarnings, 1);
});

test('order status machine enforces valid pickup and delivery flows', () => {
  assert.equal(canTransitionOrderStatus('pending', 'accepted', 'pickup'), true);
  assert.equal(canTransitionOrderStatus('pending', 'rejected', 'pickup'), true);
  assert.equal(canTransitionOrderStatus('pending', 'delivered', 'delivery'), false);
  assert.equal(getNextOrderStatus('ready', 'pickup'), 'completed');
  assert.equal(getNextOrderStatus('ready', 'delivery'), 'courier_assigned');
});
