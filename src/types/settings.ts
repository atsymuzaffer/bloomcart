export interface PublicSiteSettings {
  siteName: string;
  companyName: string;
  logoUrl?: string | null;
  mobileLogoUrl?: string | null;
  footerLogoUrl?: string | null;
  darkLogoUrl?: string | null;
  faviconUrl?: string | null;
  phone: string;
  whatsapp?: string | null;
  email: string;
  address: string;
  footerAboutText?: string | null;
  footerCopyrightText?: string | null;
  footerSecurityText?: string | null;
  footerPaymentMethodsText?: string | null;
  footerCol1Title?: string | null;
  footerCol2Title?: string | null;
  footerCol3Title?: string | null;
  freeShippingThreshold: number;
  sameDayCutoffDefault: string;
  minOrderAmount: number;
  announcementText?: string | null;
  announcementActive: boolean;
  announcementUrl?: string | null;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  youtubeUrl?: string | null;
  tiktokUrl?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  ogImageUrl?: string | null;
}

export interface PrivatePaymentSettings {
  iyzicoEnabled: boolean;
  iyzicoTestMode: boolean;
  iyzicoApiKey?: string | null;
  iyzicoSecretKey?: string | null;
  iyzicoBaseUrl?: string | null;
}
