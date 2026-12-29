export interface PermissionDefinition {
  key: string;
  label: string;
  description: string;
}

export interface PermissionGroup {
  id: string;
  title: string;
  iconName: string;
  description: string;
  permissions: PermissionDefinition[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: "admins",
    title: "Yönetici & Yetki Yönetimi",
    iconName: "ShieldCheck",
    description: "Yeni yönetici/personel hesabı açma, yetki matrisi düzenleme ve yönetici silme yetkisi.",
    permissions: [
      {
        key: "admins.manage",
        label: "Yönetici ve Yetkileri Yönetme",
        description: "Yönetici ve personel ekleyebilir, yetkilerini değiştirebilir ve silebilir.",
      },
    ],
  },
  {
    id: "orders",
    title: "Sipariş Yönetimi",
    iconName: "ShoppingBag",
    description: "Gelen müşteri siparişleri, durum güncellemeleri ve sipariş detayları.",
    permissions: [
      { key: "orders.view", label: "Siparişleri Görüntüleme", description: "Gelen sipariş listesini ve detaylarını görebilir." },
      { key: "orders.update_status", label: "Sipariş Durumu Güncelleme", description: "Sipariş durumunu (Hazırlanıyor, Yolda, Teslim Edildi vb.) değiştirebilir." },
      { key: "orders.edit", label: "Sipariş & Not Düzenleme", description: "Sipariş alıcı bilgilerini ve kart notunu düzenleyebilir." },
      { key: "orders.delete", label: "Sipariş Silme / İptal", description: "Siparişi sistemden silebilir veya iptal edebilir." },
    ],
  },
  {
    id: "products",
    title: "Ürün Yönetimi",
    iconName: "Flower",
    description: "Çiçek ürünleri, fiyatlar, stoklar ve görseller.",
    permissions: [
      { key: "products.view", label: "Ürünleri Görüntüleme", description: "Ürün listesini görebilir." },
      { key: "products.create", label: "Yeni Ürün Ekleme", description: "Yeni çiçek veya hediye ürünü ekleyebilir." },
      { key: "products.edit", label: "Ürün Düzenleme", description: "Ürün fiyat, açıklama, stok ve görsellerini güncelleyebilir." },
      { key: "products.delete", label: "Ürün Silme", description: "Ürünü katalogdan silebilir." },
    ],
  },
  {
    id: "categories",
    title: "Kategori & Taksonomi",
    iconName: "FolderSimple",
    description: "Ana ve alt çiçek kategorileri, taksonomi ve vitrin sıralaması.",
    permissions: [
      { key: "categories.view", label: "Kategorileri Görüntüleme", description: "Kategori listesini görebilir." },
      { key: "categories.create", label: "Yeni Kategori Ekleme", description: "Yeni ana veya alt kategori oluşturabilir." },
      { key: "categories.edit", label: "Kategori Düzenleme", description: "Kategori isim, görsel ve sıralamasını değiştirebilir." },
      { key: "categories.delete", label: "Kategori Silme", description: "Kategoriyi silebilir." },
    ],
  },
  {
    id: "addons",
    title: "Ekstralar (Addon Ürünler)",
    iconName: "Package",
    description: "Çikolata, vazo, peluş oyuncak, balon gibi sepete eklenen yan ürünler.",
    permissions: [
      { key: "addons.view", label: "Ekstraları Görüntüleme", description: "Ekstra ürün listesini görebilir." },
      { key: "addons.create", label: "Yeni Ekstra Ekleme", description: "Yeni ekstra ürün ekleyebilir." },
      { key: "addons.edit", label: "Ekstra Düzenleme", description: "Ekstra ürün fiyat, görsel ve bilgilerini güncelleyebilir." },
      { key: "addons.delete", label: "Ekstra Silme", description: "Ekstra ürünü silebilir." },
    ],
  },
  {
    id: "coupons",
    title: "İndirim Kuponları",
    iconName: "Tag",
    description: "Kupon kodları, yüzde/tutar indirimleri ve kampanya kuralları.",
    permissions: [
      { key: "coupons.view", label: "Kuponları Görüntüleme", description: "Kupon listesini görebilir." },
      { key: "coupons.create", label: "Yeni Kupon Oluşturma", description: "Yeni indirim kuponu tanımlayabilir." },
      { key: "coupons.edit", label: "Kupon Düzenleme", description: "Kupon indirim oranı ve geçerlilik tarihlerini güncelleyebilir." },
      { key: "coupons.delete", label: "Kupon Silme", description: "Kuponu silebilir." },
    ],
  },
  {
    id: "customers",
    title: "Müşteri Yönetimi",
    iconName: "Users",
    description: "Kayıtlı müşteriler, sipariş geçmişleri ve adresleri.",
    permissions: [
      { key: "customers.view", label: "Müşterileri Görüntüleme", description: "Müşteri listesini ve detaylarını görebilir." },
      { key: "customers.edit", label: "Müşteri Düzenleme", description: "Müşteri iletişim ve hesap bilgilerini güncelleyebilir." },
      { key: "customers.delete", label: "Müşteri Silme", description: "Müşteri hesabını silebilir." },
    ],
  },
  {
    id: "menus",
    title: "Görünüm & Menüler",
    iconName: "Layout",
    description: "Üst menü (Header), Footer sütunları ve ana sayfa vitrin blokları.",
    permissions: [
      { key: "menus.view", label: "Menüleri & Vitrini Görüntüleme", description: "Menü ve vitrin ayarlarını görebilir." },
      { key: "menus.edit", label: "Menü & Vitrin Düzenleme", description: "Header/Footer bağlantılarını ve vitrin düzenini değiştirebilir." },
    ],
  },
  {
    id: "banners",
    title: "Banner & Slaytlar",
    iconName: "Megaphone",
    description: "Ana sayfa tepe ve alt bannerları, slayt görselleri ve yönlendirmeleri.",
    permissions: [
      { key: "banners.view", label: "Bannerları Görüntüleme", description: "Banner listesini görebilir." },
      { key: "banners.create", label: "Yeni Banner Ekleme", description: "Yeni banner yükleyebilir." },
      { key: "banners.edit", label: "Banner Düzenleme", description: "Banner görsel, buton ve sıralamasını değiştirebilir." },
      { key: "banners.delete", label: "Banner Silme", description: "Bannerı silebilir." },
    ],
  },
  {
    id: "cms",
    title: "İçerik, CMS & Blog",
    iconName: "FileText",
    description: "Kurumsal sayfalar, HTML içerikler, blog yazıları ve kart notları.",
    permissions: [
      { key: "cms.view", label: "İçerikleri Görüntüleme", description: "Sayfaları ve blog yazılarını görebilir." },
      { key: "cms.create", label: "Yeni Sayfa / Blog Ekleme", description: "Yeni kurumsal sayfa veya blog yazısı ekleyebilir." },
      { key: "cms.edit", label: "İçerik Düzenleme", description: "Sayfa ve blog içeriklerini zengin editörle güncelleyebilir." },
      { key: "cms.delete", label: "İçerik Silme", description: "Sayfa veya blog yazısını silebilir." },
    ],
  },
  {
    id: "messages",
    title: "İletişim Mesajları",
    iconName: "Envelope",
    description: "İletişim formundan gelen müşteri mesajları ve destek talepleri.",
    permissions: [
      { key: "messages.view", label: "Mesajları Okuma", description: "Gelen mesajları görüntüleyebilir." },
      { key: "messages.reply", label: "Mesaj Yanıtlama / Not Ekleme", description: "Mesajlara iç not ekleyebilir ve durumu güncelleyebilir." },
      { key: "messages.delete", label: "Mesaj Silme", description: "Mesajı silebilir." },
    ],
  },
  {
    id: "reviews",
    title: "Müşteri Değerlendirmeleri",
    iconName: "Star",
    description: "Ürün yorumlarını yayına alma ve kaldırma.",
    permissions: [
      { key: "reviews.view", label: "Yorumları Görüntüleme", description: "Bekleyen ve yayındaki yorumları görebilir." },
      { key: "reviews.moderate", label: "Yorum Onaylama / Silme", description: "Yorumu yayına alabilir, gizleyebilir veya silebilir." },
    ],
  },
  {
    id: "marketing",
    title: "Bülten & Kurumsal Talepler",
    iconName: "Megaphone",
    description: "Bülten aboneleri ve kurumsal satış talepleri.",
    permissions: [
      { key: "marketing.view", label: "Bülten ve Talepleri Görme", description: "Aboneleri ve kurumsal talepleri görebilir." },
      { key: "marketing.edit", label: "Talepleri Yanıtlama", description: "Kurumsal taleplerin durumunu ve notunu değiştirebilir." },
    ],
  },
  {
    id: "reports",
    title: "Raporlar & İşlem Kaydı",
    iconName: "ChartBar",
    description: "Satış raporları ve yönetici işlem geçmişi.",
    permissions: [
      { key: "reports.view", label: "Satış Raporlarını Görme", description: "Ciro, sepet ortalaması ve çok satanları görebilir." },
      { key: "audit.view", label: "İşlem Kaydını Görme", description: "Yöneticilerin yaptığı işlemleri inceleyebilir." },
    ],
  },
  {
    id: "delivery",
    title: "Lojistik & Teslimat",
    iconName: "Truck",
    description: "İlçe teslimat bölgeleri, aynı gün teslimat saatleri ve ücretler.",
    permissions: [
      { key: "delivery.view", label: "Teslimat Ayarlarını Görme", description: "Bölge ve saat aralıklarını görebilir." },
      { key: "delivery.edit", label: "Teslimat Ayarlarını Düzenleme", description: "Bölge ücretleri, ilçeler ve teslimat saatlerini değiştirebilir." },
    ],
  },
  {
    id: "settings",
    title: "Mağaza & Ödeme Ayarları",
    iconName: "Gear",
    description: "Kurumsal bilgiler, logo, İyzico API anahtarları ve footer metinleri.",
    permissions: [
      { key: "settings.view", label: "Mağaza Ayarlarını Görme", description: "Ayarlar sayfasını görebilir." },
      { key: "settings.edit", label: "Mağaza & İyzico Ayarlarını Kaydetme", description: "Mağaza ayarlarını ve ödeme entegrasyonlarını güncelleyebilir." },
    ],
  },
];

// Tüm yetki anahtarlarının düz listesi
export const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((g) => g.permissions.map((p) => p.key));

// Hızlı Rol Şablonları (Templates)
export const ROLE_PRESETS = [
  {
    id: "SUPER_ADMIN",
    name: "Tam Yetkili Süper Admin",
    description: "Tüm sistem modüllerine, yönetici ekleme/silme ve sistem ayarlarına koşulsuz erişim.",
    role: "ADMIN" as const,
    isSuperAdmin: true,
    permissions: ALL_PERMISSIONS,
  },
  {
    id: "ORDER_MANAGER",
    name: "Sipariş & Lojistik Sorumlusu",
    description: "Siparişleri yönetme, durum güncelleme, müşteri ve teslimat bölgesi takibi.",
    role: "STAFF" as const,
    isSuperAdmin: false,
    permissions: [
      "orders.view",
      "orders.update_status",
      "orders.edit",
      "customers.view",
      "delivery.view",
      "delivery.edit",
      "messages.view",
      "messages.reply",
      "reviews.view",
      "reviews.moderate",
    ],
  },
  {
    id: "CATALOG_MANAGER",
    name: "Katalog & Ürün Yöneticisi",
    description: "Ürün ekleme/düzenleme, kategori yönetimi, ekstralar ve indirim kuponları.",
    role: "STAFF" as const,
    isSuperAdmin: false,
    permissions: [
      "products.view",
      "products.create",
      "products.edit",
      "products.delete",
      "categories.view",
      "categories.create",
      "categories.edit",
      "categories.delete",
      "addons.view",
      "addons.create",
      "addons.edit",
      "addons.delete",
      "coupons.view",
      "coupons.create",
      "coupons.edit",
      "coupons.delete",
      "banners.view",
      "banners.create",
      "banners.edit",
      "banners.delete",
    ],
  },
  {
    id: "CONTENT_EDITOR",
    name: "İçerik & CMS Editörü",
    description: "Kurumsal sayfalar, blog yazıları, kart notları ve vitrin bannerları.",
    role: "STAFF" as const,
    isSuperAdmin: false,
    permissions: [
      "cms.view",
      "cms.create",
      "cms.edit",
      "cms.delete",
      "banners.view",
      "banners.create",
      "banners.edit",
      "banners.delete",
      "menus.view",
      "menus.edit",
    ],
  },
  {
    id: "CUSTOMER_SUPPORT",
    name: "Müşteri Hizmetleri Temsilcisi",
    description: "Gelen mesajları yanıtlama, siparişleri görüntüleme ve müşteri bilgilerini inceleme.",
    role: "STAFF" as const,
    isSuperAdmin: false,
    permissions: [
      "orders.view",
      "orders.update_status",
      "customers.view",
      "messages.view",
      "messages.reply",
      "reviews.view",
      "reviews.moderate",
    ],
  },
];

export interface PermissionHolder {
  role?: string;
  isSuperAdmin?: boolean;
  permissions?: string[];
}

export function hasPermission(user: PermissionHolder | null | undefined, requiredPermission: string): boolean {
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return false;
  if (user.isSuperAdmin) return true;
  const permissions = user.permissions ?? [];
  // Yönetici yetkilerini dağıtabilen ADMIN tüm modülleri görür
  if (user.role === "ADMIN" && permissions.includes("admins.manage")) return true;
  return permissions.includes(requiredPermission);
}

/**
 * Hiç kimse kendisinde olmayan bir yetkiyi veremez; süper yönetici hesaplarına
 * yalnızca süper yöneticiler dokunabilir. Sorun yoksa null döner.
 */
export function findStaffChangeProblem(
  actor: PermissionHolder,
  target: PermissionHolder | null,
  next: Required<PermissionHolder> | null
): string | null {
  if (actor.isSuperAdmin) return null;
  if (target?.isSuperAdmin || next?.isSuperAdmin) {
    return "Süper yönetici hesaplarını yalnızca süper yöneticiler düzenleyebilir.";
  }
  if (actor.role !== "ADMIN" && (target?.role === "ADMIN" || next?.role === "ADMIN")) {
    return "Yönetici rolündeki hesapları düzenleme yetkiniz yok.";
  }
  const granted = next?.permissions.filter((key) => !target?.permissions?.includes(key)) ?? [];
  if (granted.some((key) => !hasPermission(actor, key))) return "Kendinizde olmayan bir yetkiyi veremezsiniz.";
  return null;
}
