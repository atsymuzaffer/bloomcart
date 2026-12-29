export interface NavLink {
  label: string;
  href: string;
  badge?: string | null;
  highlight?: boolean;
  children: NavLink[];
}
