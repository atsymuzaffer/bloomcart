import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Sayfa bulunamadı" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <h1 className="font-heading text-4xl font-semibold lg:text-5xl">Bu sayfa artık yok</h1>
      <p className="mt-3 text-lg text-muted-foreground">Adres değişmiş ya da ürün satıştan kalkmış olabilir.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button size="lg" asChild><Link href="/cicekler">Çiçeklere bak</Link></Button>
        <Button size="lg" variant="outline" asChild><Link href="/siparis-takip">Siparişimi bul</Link></Button>
      </div>
    </div>
  );
}
