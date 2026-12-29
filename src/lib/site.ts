export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://example.com").replace(/\/+$/, "");

/** Ödeme dönüşü ve e-posta bağlantıları için uygulamanın çalıştığı adres. */
export function getAppUrl(): string {
  return (process.env.APP_URL || process.env.AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
    .replace(/\/+$/, "");
}

export function orderPath(orderNumber: string, accessToken: string | null): string {
  const query = new URLSearchParams({ no: orderNumber, ...(accessToken ? { anahtar: accessToken } : {}) });
  return `/siparis-takip?${query}`;
}
