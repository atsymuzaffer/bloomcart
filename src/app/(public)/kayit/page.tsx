import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Kayıt Ol | Florist Commerce",
};

export default function RegisterPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-16 sm:px-6">
      <div className="text-center">
        <h1 className="font-heading text-3xl font-semibold">Kayıt Ol</h1>
        <p className="mt-2 text-muted-foreground">
          Hızlı sipariş takibi ve özel gün hatırlatıcıları için hesap oluşturun.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
