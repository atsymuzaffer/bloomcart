import { ContentPage, contentMetadata } from "@/components/shared/content-page";
import { getPublicSiteSettings } from "@/lib/data/settings";

export const generateMetadata = () => contentMetadata("hakkimizda", "Hakkımızda");

export default async function AboutPage() {
  const settings = await getPublicSiteSettings();
  return (
    <ContentPage slug="hakkimizda" title="Hakkımızda">
      <p>{settings.companyName}, çiçeği seçtiğiniz gün ve saatte, yazdığınız notla birlikte alıcısına ulaştırır.</p>
      <p>Sorularınız için {settings.phone} numarasından ya da {settings.email} adresinden bize ulaşabilirsiniz.</p>
    </ContentPage>
  );
}
