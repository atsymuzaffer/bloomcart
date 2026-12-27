import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
};

export default nextConfig;
