export const HOME_SECTIONS = {
  GIFT_CARD_HERO: { label: "Hediye kartı girişi", description: "Müşteri notunu yazarak başlar. Görsel olarak buket fotoğrafı ekleyebilirsiniz.", fields: ["image"] },
  CATEGORY_STORIES: { label: "Kategori şeridi", description: "Tüm üst kategorilere kısa yol.", fields: ["title"] },
  PRODUCT_SHELF: { label: "Seçili ürünler", description: "Ürün formunda “Ana sayfada göster” işaretli ürünler.", fields: ["title", "subtitle"] },
  CAMPAIGN_BANNERS: { label: "Üst bannerlar", description: "Bannerlar sayfasında konumu üst olan görseller.", fields: [] },
  CAMPAIGN_BANNERS_2: { label: "Alt bannerlar", description: "Bannerlar sayfasında konumu alt olan görseller.", fields: [] },
  TRUST_BAR: { label: "Teslimat bilgileri", description: "Son sipariş saati, bölge ve ücretsiz teslimat bilgisi. Ayarlardan üretilir.", fields: [] },
  CATEGORY_PROMOS: { label: "Öne çıkan kategoriler", description: "Kategori formunda “Ana sayfada göster” işaretli kategoriler.", fields: ["title"] },
  FAVORITES: { label: "Ziyaretçinin favorileri", description: "Yalnızca favorisi olan ziyaretçiye görünür.", fields: [] },
  REVIEWS: { label: "Müşteri yorumları", description: "Onaylanmış yorumlar. Yorum yoksa görünmez.", fields: ["title"] },
  BLOG: { label: "Blog yazıları", description: "Son üç yazı.", fields: ["title"] },
} satisfies Record<string, { label: string; description: string; fields: ("title" | "subtitle" | "image")[] }>;

export type HomeSectionType = keyof typeof HOME_SECTIONS;

export const DEFAULT_HOME_SECTIONS: HomeSectionType[] = [
  "GIFT_CARD_HERO", "CATEGORY_STORIES", "PRODUCT_SHELF", "CAMPAIGN_BANNERS", "TRUST_BAR",
  "CAMPAIGN_BANNERS_2", "FAVORITES", "REVIEWS", "BLOG",
];

// Eski sürüm bu yönetici etiketlerini başlık olarak kaydediyordu; vitrinde gösterilmez
const LEGACY_TITLES = new Set([
  "Kategori Hikayeleri (Stories)", "Üst Kampanya Bannerları (2'li)", "Favorilerim Vitrini",
  "Öne Çıkan Kategori Kartları & Bannerları", "Alt Kampanya Bannerları", "Seçili Ürünler Vitrini",
  "Neden Biz? / Güven Rozetleri", "Müşteri Değerlendirmeleri & Sosyal Kanıt",
]);

export const cleanSectionTitle = (title: string | null) => (title && !LEGACY_TITLES.has(title) ? title : null);
