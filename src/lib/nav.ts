import type { NavLink } from "@/types/nav";

/** Eski kayıtlardaki "tüm çiçekler" adresini yeni liste sayfasına çevirir. */
export const normalizeHref = (href: string) => (href === "/kategori/tum-cicekler" ? "/cicekler" : href);

interface CategoryNode {
  name: string;
  slug: string;
  showInMainNav?: boolean;
  children?: CategoryNode[];
}

const toLink = (category: CategoryNode): NavLink => ({
  label: category.name,
  href: `/kategori/${category.slug}`,
  children: (category.children ?? []).map(toLink),
});

/** Panelde menü kurulmuşsa onu, kurulmamışsa kategorilerden üretilen menüyü döner. */
export function buildMainNav(
  categories: CategoryNode[],
  items: { label: string; href: string; badgeText: string | null; isMegaMenu: boolean }[],
  occasionSlug: string
): NavLink[] {
  const shopCategories = categories.filter((c) => c.slug !== occasionSlug);
  const occasions = categories.find((c) => c.slug === occasionSlug);
  const allFlowers: NavLink = { label: "Tüm çiçekler", href: "/cicekler", children: [] };

  if (items.length > 0) {
    return items.map((item) => {
      const href = normalizeHref(item.href);
      const category = categories.find((c) => href === `/kategori/${c.slug}`);
      return {
        label: item.label,
        href: category?.slug === occasionSlug ? "/cicekler" : href,
        badge: item.badgeText,
        children: item.isMegaMenu ? shopCategories.map(toLink) : category ? toLink(category).children : [],
      };
    });
  }
  return [
    allFlowers,
    ...shopCategories.filter((c) => c.showInMainNav).map(toLink),
    ...(occasions?.children?.length ? [{ ...toLink(occasions), href: "/cicekler" }] : []),
    { label: "İndirimdekiler", href: "/indirimdekiler", children: [], highlight: true },
  ];
}
