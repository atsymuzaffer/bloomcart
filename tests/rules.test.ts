import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dayToDate, isValidDay } from "../src/lib/commerce/dates";
import { nextOccurrence } from "../src/lib/commerce/reminders";
import { canChangeStatus, needsRestock } from "../src/lib/commerce/status";
import { findStaffChangeProblem, hasPermission } from "../src/lib/constants/permissions";
import { toCsv } from "../src/lib/csv";
import { safeCallbackUrl } from "../src/lib/safe-redirect";
import { detectImageExtension, isUnsafeSvg } from "../src/lib/uploads";

const bytes = (text: string) => new TextEncoder().encode(text);

describe("özel gün hatırlatması", () => {
  const yearly = (day: string) => ({ eventDate: dayToDate(day), repeatsYearly: true });
  it("bu yıl geçtiyse gelecek yılı verir", () => {
    assert.deepEqual(nextOccurrence(yearly("1990-01-05"), "2026-12-29"), { day: "2027-01-05", daysLeft: 7 });
  });
  it("aynı gün sıfır gün kalmıştır", () => {
    assert.equal(nextOccurrence(yearly("1990-12-29"), "2026-12-29")?.daysLeft, 0);
  });
  it("29 Şubat artık olmayan yılda 28 Şubat olur", () => {
    assert.equal(nextOccurrence(yearly("2024-02-29"), "2027-01-01")?.day, "2027-02-28");
    assert.equal(nextOccurrence(yearly("2024-02-29"), "2028-01-01")?.day, "2028-02-29");
  });
  it("tekrarlamayan geçmiş gün için hatırlatma yoktur", () => {
    assert.equal(nextOccurrence({ eventDate: dayToDate("2026-01-01"), repeatsYearly: false }, "2026-12-29"), null);
  });
});

describe("yetkiler", () => {
  const staff = { role: "STAFF", isSuperAdmin: false, permissions: ["orders.view"] };
  it("müşteri rolü listesi dolu olsa da panele yetkili değildir", () => {
    assert.equal(hasPermission({ role: "CUSTOMER", isSuperAdmin: true, permissions: ["orders.view"] }, "orders.view"), false);
  });
  it("yalnızca verilen yetki geçerlidir", () => {
    assert.equal(hasPermission(staff, "orders.view"), true);
    assert.equal(hasPermission(staff, "settings.edit"), false);
  });
  it("kimse kendinde olmayan yetkiyi veremez", () => {
    const next = { role: "STAFF", isSuperAdmin: false, permissions: ["settings.edit"] };
    assert.ok(findStaffChangeProblem(staff, null, next));
    assert.ok(findStaffChangeProblem(staff, { role: "ADMIN", isSuperAdmin: true }, null));
    assert.equal(findStaffChangeProblem({ role: "ADMIN", isSuperAdmin: true }, null, next), null);
  });
});

describe("sipariş durumu", () => {
  const order = { status: "PENDING" as const, paymentStatus: "PENDING" as const, paymentProvider: "BANK_TRANSFER" };
  it("ödenmemiş sipariş hazırlanamaz", () => assert.ok(canChangeStatus(order, "PREPARING")));
  it("iptal durumu elle seçilemez", () => assert.ok(canChangeStatus({ ...order, paymentStatus: "PAID" }, "CANCELLED")));
  it("yola çıkan çiçek stoğa dönmez", () => {
    assert.equal(needsRestock("PREPARING"), true);
    assert.equal(needsRestock("OUT_FOR_DELIVERY"), false);
  });
});

describe("giriş sonrası yönlendirme", () => {
  it("site içi adresi korur", () => assert.equal(safeCallbackUrl("/checkout?a=1"), "/checkout?a=1"));
  for (const url of ["https://kotu.example", "//kotu.example", "/\\kotu.example", "javascript:alert(1)"]) {
    it(`${url} reddedilir`, () => assert.equal(safeCallbackUrl(url), "/"));
  }
});

describe("CSV", () => {
  it("formül gibi başlayan metni etkisizleştirir", () => {
    assert.ok(toCsv(["a"], [['=HYPERLINK("x")']]).includes(`"'=HYPERLINK(""x"")"`));
  });
  it("negatif sayıya dokunmaz", () => assert.ok(toCsv(["a"], [[-5]]).endsWith('"-5"')));
});

describe("görsel yükleme", () => {
  it("türü içerikten anlar", () => {
    assert.equal(detectImageExtension(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "jpg");
    assert.equal(detectImageExtension(bytes("<html><script>")), null);
  });
  it("çalıştırılabilir SVG'yi yakalar", () => {
    assert.equal(isUnsafeSvg(bytes('<svg onload="x()"></svg>')), true);
    assert.equal(isUnsafeSvg(bytes("<svg><script>1</script></svg>")), true);
    assert.equal(isUnsafeSvg(bytes('<svg><path d="M0 0"/></svg>')), false);
  });
});

describe("tarih", () => {
  it("olmayan günü reddeder", () => {
    assert.equal(isValidDay("2027-02-29"), false);
    assert.equal(isValidDay("2027-02-28"), true);
  });
});
