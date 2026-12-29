import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildPaymentBasket,
  calculateDeliveryFee,
  calculateTotal,
  checkDeliveryTime,
  evaluateCoupon,
  findZone,
  type CouponRule,
  type PricedLine,
} from "../src/lib/commerce/pricing";
import { storeToday, storeDayStart } from "../src/lib/commerce/dates";

const zones = [
  { id: "merkez", districts: ["Merkez"] },
  { id: "kadikoy", districts: ["İstanbul - Kadıköy", "İstanbul - Üsküdar"] },
  { id: "sisli", districts: ["Şişli"] },
  { id: "edirne", districts: ["Edirne - Merkez"] },
];

describe("teslimat bölgesi", () => {
  it("il önekli ve yalın ilçe adını eşleştirir", () => {
    assert.equal(findZone(zones, "İstanbul", "Kadıköy")?.id, "kadikoy");
    assert.equal(findZone(zones, "İstanbul", "Şişli")?.id, "sisli");
  });
  it("aynı adlı ilçelerde il önekli kaydı tercih eder", () => {
    assert.equal(findZone(zones, "Edirne", "Merkez")?.id, "edirne");
  });
  it("hizmet verilmeyen ilçe için null döner", () => {
    assert.equal(findZone(zones, "Ankara", "Çankaya"), null);
    assert.equal(findZone(zones, "İstanbul", ""), null);
  });
  it("ücretsiz teslimat eşiğini uygular, 0 eşiği kapalı sayar", () => {
    assert.equal(calculateDeliveryFee(1499.99, 75, 1500), 75);
    assert.equal(calculateDeliveryFee(1500, 75, 1500), 0);
    assert.equal(calculateDeliveryFee(99999, 75, 0), 75);
  });
});

describe("teslimat zamanı", () => {
  const slot = { startTime: "09:00", endTime: "12:00" };
  // UTC 22:30 = İstanbul'da ertesi gün 01:30
  const lateNight = new Date("2026-12-29T22:30:00Z");
  it("günü İstanbul saatine göre hesaplar", () => {
    assert.equal(storeToday(lateNight), "2026-12-30");
    assert.match(checkDeliveryTime("2026-12-29", slot, "15:00", lateNight) ?? "", /tarihi/);
    assert.equal(checkDeliveryTime("2026-12-30", slot, "15:00", lateNight), null);
    assert.equal(storeDayStart("2026-12-30").toISOString(), "2026-12-29T21:00:00.000Z");
  });
  it("kesim saatini ve geçmiş aralığı reddeder", () => {
    const at = (time: string) => new Date(`2026-12-30T${time}:00+03:00`);
    assert.match(checkDeliveryTime("2026-12-30", null, "15:00", at("15:00")) ?? "", /15:00/);
    assert.match(checkDeliveryTime("2026-12-30", slot, "15:00", at("12:30")) ?? "", /aralığı/);
    assert.equal(checkDeliveryTime("2026-12-31", slot, "15:00", at("18:00")), null);
  });
  it("bozuk ve çok ileri tarihi reddeder", () => {
    const now = new Date("2026-12-30T10:00:00+03:00");
    for (const day of ["2026-02-30", "yarın", "2027-06-01"]) assert.ok(checkDeliveryTime(day, slot, null, now), day);
  });
});

const line = (extra: Partial<PricedLine> = {}): PricedLine => ({
  kind: "product", productId: "p1", categoryIds: ["gul", "cicek"], unitPrice: 450, quantity: 1, ...extra,
});
const coupon = (extra: Partial<CouponRule> = {}): CouponRule => ({
  type: "PERCENT", value: 50, minOrderAmount: null, maxDiscount: null, startsAt: null, endsAt: null,
  usageLimit: null, usedCount: 0, perUserLimit: null, isActive: true, scope: "ALL", categoryIds: [],
  productIds: [], targetAudience: "ALL_PUBLIC", ...extra,
});
const guest = { isLoggedIn: false, isAssigned: false, isUsed: false, timesUsed: 0 };
const member = { ...guest, isLoggedIn: true };
const now = new Date("2026-12-29T12:00:00Z");
const discountOf = (c: CouponRule | null, lines = [line()], customer = guest) => {
  const result = evaluateCoupon(c, lines, customer, now);
  return result.ok ? result.discount : result.error;
};

describe("kupon", () => {
  it("yüzde ve sabit indirimi hesaplar, üst sınırları uygular", () => {
    assert.equal(discountOf(coupon()), 225);
    assert.equal(discountOf(coupon({ maxDiscount: 100 })), 100);
    assert.equal(discountOf(coupon({ type: "FIXED", value: 1000 })), 450);
    assert.equal(discountOf(coupon({ value: 10 }), [line({ unitPrice: 99.95 })]), 10);
  });
  it("süresi dolmuş, tükenmiş, pasif ve bulunmayan kuponu reddeder", () => {
    assert.match(String(discountOf(coupon({ endsAt: new Date("2026-12-01") }))), /süresi doldu/);
    assert.match(String(discountOf(coupon({ startsAt: new Date("2027-01-01") }))), /başlamadı/);
    assert.match(String(discountOf(coupon({ usageLimit: 1, usedCount: 1 }))), /doldu/);
    assert.match(String(discountOf(coupon({ isActive: false }))), /kullanımda değil/);
    assert.match(String(discountOf(null)), /bulunamadı/);
  });
  it("minimum tutarı arar", () => {
    assert.match(String(discountOf(coupon({ minOrderAmount: 500 }))), /en az 500/);
    assert.equal(discountOf(coupon({ minOrderAmount: 450 })), 225);
  });
  it("hedef kitleyi ve kişi başı sınırı uygular", () => {
    const assigned = coupon({ targetAudience: "NEW_CUSTOMERS" });
    assert.match(String(discountOf(assigned)), /giriş/);
    assert.match(String(discountOf(assigned, undefined, member)), /tanımlı değil/);
    assert.equal(discountOf(assigned, undefined, { ...member, isAssigned: true }), 225);
    assert.match(String(discountOf(assigned, undefined, { ...member, isAssigned: true, isUsed: true })), /daha önce/);
    assert.match(String(discountOf(coupon({ perUserLimit: 1 }), undefined, { ...member, timesUsed: 1 })), /hakkınız doldu/);
  });
  it("kategori kapsamı üst kategoriyi kapsar, ekstraları dışarıda bırakır", () => {
    const scoped = coupon({ scope: "CATEGORY", categoryIds: ["cicek"] });
    const addon = line({ kind: "addon", productId: null, categoryIds: [], unitPrice: 200 });
    assert.equal(discountOf(scoped, [line(), addon]), 225);
    assert.match(String(discountOf(scoped, [addon])), /geçerli değil/);
    assert.match(String(discountOf(coupon({ scope: "PRODUCT", productIds: ["p2"] }))), /geçerli değil/);
  });
});

describe("ödeme sepeti", () => {
  const sum = (items: { price: number }[]) => Math.round(items.reduce((s, i) => s + i.price * 100, 0)) / 100;
  it("satır toplamı her zaman ödenecek tutara eşittir", () => {
    for (const [prices, discount, fee] of [
      [[450], 225, 40], [[99.95, 33.33, 0.01], 17.77, 75], [[100, 100, 100], 100, 0], [[450], 450, 40],
    ] as [number[], number, number][]) {
      const lines = prices.map((unitPrice, i) => ({ id: `${i}`, name: `${i}`, unitPrice, quantity: 3 }));
      const subtotal = sum(lines.map((l) => ({ price: l.unitPrice * 3 })));
      const basket = buildPaymentBasket(lines, discount, fee);
      assert.equal(sum(basket), calculateTotal(subtotal, discount, fee));
      assert.ok(basket.every((item) => item.price > 0));
    }
  });
});
