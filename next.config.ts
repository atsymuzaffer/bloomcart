import path from "node:path";
import type { NextConfig } from "next";

// iyzico ödeme formu dış betik ve banka sayfası yüklediği için script/form
// kaynakları kısıtlanmaz; çerçeveleme ve eklenti yolları kapalıdır.
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: path.resolve(__dirname),
  },
  // iyzipay SDK, kaynak modüllerini dinamik `require()` ile yüklüyor;
  // bundler bunu statik olarak çözemediği için harici paket olarak işaretliyoruz.
  serverExternalPackages: ["iyzipay"],
  // Yerel geliştirme veritabanı (prisma dev) tek seferde az sayıda bağlantı
  // kaldırabiliyor; build sırasında paralel worker sayısını sınırlayarak
  // "connection closed" hatalarını önlüyoruz.
  experimental: {
    cpus: 1,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    {
      // Yüklenen SVG doğrudan açılsa bile betik çalıştıramaz
      source: "/uploads/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox" },
      ],
    },
  ],
};

export default nextConfig;
