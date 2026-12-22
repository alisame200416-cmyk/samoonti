export type SupportedLang = 'ar' | 'en' | 'ku';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'courier_assigned'
  | 'picked_up'
  | 'on_the_way'
  | 'delivered'
  | 'completed'
  | 'rejected';

export interface CartItemInput {
  productId: number;
  bakeryId: number;
  unitPriceIqd: number;
  quantity: number;
  name?: string;
}

export interface PickupSlot {
  value: string; // HH:MM
  label: string;
  available: boolean;
  loadCount: number;
  capacity: number;
  recommended: boolean;
  reasonKey: 'optimal' | 'busy' | 'full' | 'closed';
}

export interface BakeryRankInput {
  id: number;
  lat: number;
  lng: number;
  rating: number;
  prepTimeMin: number;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  avgPriceIqd: number;
  inStockCount: number;
  totalProducts: number;
  status: string;
}

export interface BakeryRecommendationScore {
  bakeryId: number;
  distanceKm: number;
  score: number;
  reasons: Array<'closest' | 'top_rated' | 'fast_prep' | 'good_value' | 'high_stock' | 'delivers'>;
}

export interface DemandForecastItem {
  productId: number;
  nameAr: string;
  nameEn: string;
  nameKu: string;
  currentStock: number;
  dailyBaseline: number;
  recentSoldQty: number;
  predictedDemand: number;
  recommendedBake: number;
  status: 'stockout_risk' | 'surplus_risk' | 'balanced';
}

export const ORDER_FLOW_DELIVERY: OrderStatus[] = [
  'pending',
  'accepted',
  'preparing',
  'ready',
  'courier_assigned',
  'picked_up',
  'on_the_way',
  'delivered',
  'completed',
];

export const ORDER_FLOW_PICKUP: OrderStatus[] = [
  'pending',
  'accepted',
  'preparing',
  'ready',
  'completed',
];

export function formatIqd(amount: number, lang: SupportedLang = 'ar'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat('en-US').format(safe);
  if (lang === 'ar') return `${formatted} د.ع`;
  if (lang === 'ku') return `${formatted} د.ع`;
  return `${formatted} IQD`;
}

export function normalizeIraqiPhone(raw: string): { valid: boolean; normalized: string } {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  // Accept +9647XXXXXXXXX, 009647XXXXXXXXX, 9647XXXXXXXXX, or 07XXXXXXXXX
  if (/^\+9647[3-9]\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: cleaned };
  }
  if (/^009647[3-9]\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: `+${cleaned.slice(2)}` };
  }
  if (/^9647[3-9]\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: `+${cleaned}` };
  }
  if (/^07[3-9]\d{8}$/.test(cleaned)) {
    return { valid: true, normalized: `+964${cleaned.slice(1)}` };
  }
  return { valid: false, normalized: cleaned };
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function calculateCartSummary(
  items: CartItemInput[],
  fulfillmentType: 'pickup' | 'delivery',
  bakeryDeliveryFeeIqd: number,
  minOrderIqd: number,
): {
  subtotalIqd: number;
  deliveryFeeIqd: number;
  totalIqd: number;
  itemCount: number;
  meetsMinimum: boolean;
  singleBakeryValid: boolean;
} {
  if (items.length === 0) {
    return {
      subtotalIqd: 0,
      deliveryFeeIqd: 0,
      totalIqd: 0,
      itemCount: 0,
      meetsMinimum: false,
      singleBakeryValid: true,
    };
  }
  const bakeryIds = new Set(items.map((item) => item.bakeryId));
  const singleBakeryValid = bakeryIds.size === 1;
  const subtotalIqd = items.reduce(
    (sum, item) => sum + Math.max(0, Math.round(item.unitPriceIqd)) * Math.max(0, Math.floor(item.quantity)),
    0,
  );
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, Math.floor(item.quantity)), 0);
  const deliveryFeeIqd = fulfillmentType === 'delivery' ? Math.max(0, Math.round(bakeryDeliveryFeeIqd)) : 0;
  const totalIqd = subtotalIqd + deliveryFeeIqd;
  const meetsMinimum = fulfillmentType === 'pickup' ? subtotalIqd > 0 : subtotalIqd >= minOrderIqd;
  return { subtotalIqd, deliveryFeeIqd, totalIqd, itemCount, meetsMinimum, singleBakeryValid };
}

export function parseOpeningHours(openingHours: string): { openHour: number; closeHour: number } {
  const match = openingHours.match(/^(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})$/);
  if (!match) return { openHour: 6, closeHour: 22 };
  const openHour = Math.min(23, Math.max(0, Number(match[1])));
  const closeHour = Math.min(24, Math.max(openHour + 1, Number(match[3])));
  return { openHour, closeHour };
}

export function generateSmartPickupSlots(
  openingHours: string,
  hourlyCapacity: number,
  bookedBySlot: Record<string, number>,
  prepTimeMin: number,
  isToday: boolean,
  currentHour = 9,
): PickupSlot[] {
  const { openHour, closeHour } = parseOpeningHours(openingHours);
  const cap = Math.max(1, hourlyCapacity);
  const slots: PickupSlot[] = [];

  for (let hour = openHour; hour < closeHour; hour++) {
    for (const min of [0, 30]) {
      const value = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
      const halfCap = Math.max(1, Math.ceil(cap / 2));
      const loadCount = bookedBySlot[value] ?? 0;

      // Disable past slots if scheduling for today (respecting prepTimeMin)
      const slotMinutes = hour * 60 + min;
      const minAllowedMinutes = currentHour * 60 + prepTimeMin;
      if (isToday && slotMinutes < minAllowedMinutes) {
        slots.push({
          value,
          label: value,
          available: false,
          loadCount,
          capacity: halfCap,
          recommended: false,
          reasonKey: 'closed',
        });
        continue;
      }

      const ratio = loadCount / halfCap;
      const available = loadCount < halfCap;
      const reasonKey: PickupSlot['reasonKey'] = !available
        ? 'full'
        : ratio >= 0.65
          ? 'busy'
          : 'optimal';

      slots.push({
        value,
        label: value,
        available,
        loadCount,
        capacity: halfCap,
        recommended: available && ratio <= 0.35 && hour >= 7 && hour <= 20,
        reasonKey,
      });
    }
  }

  // Ensure at most 3 top recommended slots so UI stays decisive
  let recCount = 0;
  for (const slot of slots) {
    if (slot.recommended) {
      recCount++;
      if (recCount > 3) slot.recommended = false;
    }
  }

  return slots;
}

export function rankBakeriesSmart(
  bakeries: BakeryRankInput[],
  userLat: number,
  userLng: number,
): BakeryRecommendationScore[] {
  return bakeries
    .map((b) => {
      const distanceKm = haversineDistanceKm(userLat, userLng, b.lat, b.lng);
      const stockRatio = b.totalProducts > 0 ? b.inStockCount / b.totalProducts : 0;
      const distScore = Math.max(0, 100 - distanceKm * 8);
      const ratingScore = (b.rating / 5) * 100;
      const prepScore = Math.max(0, 100 - b.prepTimeMin * 2.5);
      const valueScore = Math.max(0, 100 - b.avgPriceIqd / 200);
      const openBonus = b.status === 'open' ? 20 : -35;

      const score = Math.round(
        distScore * 0.3 +
          ratingScore * 0.25 +
          prepScore * 0.18 +
          stockRatio * 100 * 0.15 +
          valueScore * 0.12 +
          openBonus,
      );

      const reasons: BakeryRecommendationScore['reasons'] = [];
      if (distanceKm <= 3.5) reasons.push('closest');
      if (b.rating >= 4.7) reasons.push('top_rated');
      if (b.prepTimeMin <= 18) reasons.push('fast_prep');
      if (b.avgPriceIqd > 0 && b.avgPriceIqd <= 2500) reasons.push('good_value');
      if (stockRatio >= 0.85) reasons.push('high_stock');
      if (b.deliveryEnabled) reasons.push('delivers');

      return { bakeryId: b.id, distanceKm, score, reasons: reasons.slice(0, 3) };
    })
    .sort((a, b) => b.score - a.score);
}

export function computeDemandForecast(
  products: Array<{
    id: number;
    nameAr: string;
    nameEn: string;
    nameKu: string;
    stockQty: number;
    dailyBaseline: number;
  }>,
  soldQtyByProduct: Record<number, number>,
  dayOfWeek = new Date().getDay(),
): {
  items: DemandForecastItem[];
  peakHours: string[];
  totalPredictedUnits: number;
  stockoutWarnings: number;
  surplusWarnings: number;
} {
  // Friday/Saturday weekend bump in Iraq
  const weekendFactor = dayOfWeek === 5 || dayOfWeek === 6 ? 1.18 : 1.0;

  const items: DemandForecastItem[] = products.map((p) => {
    const recentSoldQty = soldQtyByProduct[p.id] ?? 0;
    const blended = Math.max(p.dailyBaseline * 0.72 + recentSoldQty * 0.45, recentSoldQty * 1.1);
    const predictedDemand = Math.max(10, Math.round(blended * weekendFactor));
    const recommendedBake = Math.max(0, predictedDemand - p.stockQty);

    let status: DemandForecastItem['status'] = 'balanced';
    if (p.stockQty < predictedDemand * 0.5) status = 'stockout_risk';
    else if (p.stockQty > predictedDemand * 1.35) status = 'surplus_risk';

    return {
      productId: p.id,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      nameKu: p.nameKu,
      currentStock: p.stockQty,
      dailyBaseline: p.dailyBaseline,
      recentSoldQty,
      predictedDemand,
      recommendedBake,
      status,
    };
  });

  return {
    items,
    peakHours: ['06:30 – 08:30', '17:30 – 19:30'],
    totalPredictedUnits: items.reduce((sum, i) => sum + i.predictedDemand, 0),
    stockoutWarnings: items.filter((i) => i.status === 'stockout_risk').length,
    surplusWarnings: items.filter((i) => i.status === 'surplus_risk').length,
  };
}

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus,
  fulfillmentType: 'pickup' | 'delivery',
): boolean {
  if (from === to) return false;
  if (from === 'pending' && to === 'rejected') return true;
  if (from === 'rejected' || from === 'completed') return false;

  const flow = fulfillmentType === 'delivery' ? ORDER_FLOW_DELIVERY : ORDER_FLOW_PICKUP;
  const fromIdx = flow.indexOf(from);
  const toIdx = flow.indexOf(to);
  if (fromIdx === -1 || toIdx === -1) return false;
  return toIdx === fromIdx + 1 || (from === 'delivered' && to === 'completed');
}

export function getNextOrderStatus(
  current: OrderStatus,
  fulfillmentType: 'pickup' | 'delivery',
): OrderStatus | null {
  const flow = fulfillmentType === 'delivery' ? ORDER_FLOW_DELIVERY : ORDER_FLOW_PICKUP;
  const idx = flow.indexOf(current);
  if (idx === -1 || idx >= flow.length - 1) return null;
  return flow[idx + 1];
}

export function interpolateRoutePoint(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  progress: number, // 0..1
): { lat: number; lng: number } {
  const t = Math.max(0, Math.min(1, progress));
  // Subtle perpendicular curve offset for a realistic street-path feel
  const arc = Math.sin(t * Math.PI) * 0.0022;
  const lat = startLat + (endLat - startLat) * t + arc * (endLng >= startLng ? 1 : -1);
  const lng = startLng + (endLng - startLng) * t - arc * (endLat >= startLat ? 0.6 : -0.6);
  return { lat, lng };
}

export function getSimulatedRouteWaypoints(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  steps = 20,
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const p = interpolateRoutePoint(startLat, startLng, endLat, endLng, i / steps);
    pts.push([p.lat, p.lng]);
  }
  return pts;
}
