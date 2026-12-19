import { createElement } from "react";
import { BedDouble, Building2, Coffee, Landmark, Laptop, Mountain, Music, ShoppingBag, Sparkles, Tent, UtensilsCrossed } from "lucide-react";
import type { LucideIcon, LucideProps } from "lucide-react";

/** One icon per category key (config/categories.ts). */
export const CATEGORY_ICON: Record<string, LucideIcon> = {
  hotels: BedDouble,
  hostels: Tent,
  cafes: Coffee,
  restaurants: UtensilsCrossed,
  malls: ShoppingBag,
  coworking: Laptop,
  nightlife: Music,
  mountain: Mountain,
  spa: Sparkles,
  attractions: Landmark,
};

export function CategoryIcon({ categoryKey, ...props }: { categoryKey: string } & LucideProps) {
  return createElement(CATEGORY_ICON[categoryKey] ?? Building2, { "aria-hidden": true, ...props });
}
