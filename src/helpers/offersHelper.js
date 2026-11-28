import { MENU_ITEMS } from "../data/menuData";

export function getHotDealProducts(extraItems = []) {
  const source =
    Array.isArray(extraItems) && extraItems.length > 0 ? extraItems : MENU_ITEMS;

  return (source || []).slice(0, 6).map((item, idx) => {
    const basePrice = Number(item.price) || 9.99;
    const discountPct = [20, 25, 15, 30, 20, 15][idx % 6];
    const discountedPrice = Number(
      (basePrice * (1 - discountPct / 100)).toFixed(2)
    );

    return {
      ...item,
      name: typeof item.name === "string" ? item.name : item.name?.en || "Savora Deal",
      originalPrice: basePrice,
      discountedPrice,
      discountBadge: `${discountPct}% OFF`,
    };
  });
}