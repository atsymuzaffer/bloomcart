import { MapPin, Phone, Envelope, Clock } from "@phosphor-icons/react/ssr";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata = {
  title: "İletişim | Florist Commerce",
};

const info = [
  { icon: MapPin, label: "Adres", value: "Example City" },
  { icon: Phone, label: "Telefon", value: "0850 000 00 00" },
  { icon: Envelope, label: "E-posta", value: "hello@example.com" },
  { icon: Clock, label: "Çalışma Saatleri", value: "Her gün 08:00 - 20:00" },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-4xl font-semibold">İletişim</h1>
      <p className="mt-2 max-w-lg text-muted-foreground">
        Sorularınız, özel siparişleriniz veya geri bildirimleriniz için bize
        ulaşın.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          {info.map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <item.icon className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-sm text-muted-foreground">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
