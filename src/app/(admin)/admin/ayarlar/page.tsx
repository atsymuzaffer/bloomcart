import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/constants/permissions";
import { getEditableSiteSettings } from "@/lib/data/settings";

export const metadata = { title: "Mağaza ayarları" };

export default async function AdminSettingsPage() {
  const user = await requirePagePermission("settings.view");
  return (
    <>
      <PageHeader title="Mağaza ayarları" />
      <SettingsForm settings={await getEditableSiteSettings()} canEdit={hasPermission(user, "settings.edit")} />
    </>
  );
}
