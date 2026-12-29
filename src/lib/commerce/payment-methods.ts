export type PaymentMethod = "IYZICO" | "BANK_TRANSFER" | "TEST";

/** Hiçbir yöntem ayarlanmamışsa mağaza deneme modundadır: sipariş kaydedilir, ödeme alınmaz. */
export function getPaymentMethods(iyzicoEnabled: boolean, bankTransferEnabled: boolean): PaymentMethod[] {
  const methods: PaymentMethod[] = [];
  if (iyzicoEnabled) methods.push("IYZICO");
  if (bankTransferEnabled) methods.push("BANK_TRANSFER");
  return methods.length > 0 ? methods : ["TEST"];
}
