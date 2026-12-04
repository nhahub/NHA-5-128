import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/cartSlice";
import { getHotDealProducts } from "../../helpers/offersHelper";

const CATEGORIES = [
  { id: "All", label: "All", icon: null },
  { id: "Fast Food", label: "Fast Food", icon: "🍔" },
  { id: "Appetizers", label: "Appetizers", icon: "🍟" },
  { id: "Baked Goods", label: "Baked Goods", icon: "🥐" },
  { id: "Desserts", label: "Desserts", icon: "🍨" },
  { id: "Drinks", label: "Drinks", icon: "🥤" },
];

const FALLBACK_HOT_DEALS = [
  {
    id: "hot-double-pepperoni",
    name: "Double Pepperoni Feast",
    category: "Fast Food",
    price: 6.99,
    discountedPrice: 4.89,
    discountPercent: 30,
    badgeText: "30% Off",
    image: "/images/smoky-pepperoni.jpg",
  },
  {
    id: "hot-ultimate-burger-combo",
    name: "Ultimate Burger Combo",
    category: "Fast Food",
    price: 12.99,
    discountedPrice: 6.5,
    discountPercent: 50,
    badgeText: "Buy 1 Get 1",
    image: "/images/classic-beef-burger.jpg",
  },
  {
    id: "hot-mega-family-box",
    name: "Mega Family Party Box",
    category: "Appetizers",
    price: 16.99,
    discountedPrice: 12.25,
    discountPercent: 25,
    badgeText: "25% Off",
    image: "/images/weekend-feast.png",
  },
  {
    id: "hot-french-croissant-duo",
    name: "French Croissant Duo",
    category: "Baked Goods",
    price: 8.5,
    discountedPrice: 5.95,
    discountPercent: 30,
    badgeText: "30% Off",
    image: "/images/butter-croissant.jpg",
  },
  {
    id: "hot-vanilla-sundae-treat",
    name: "Vanilla Sundae Treat",
    category: "Desserts",
    price: 5.99,
    discountedPrice: 4.49,
    discountPercent: 25,
    badgeText: "25% Off",
    image: "/images/classic-beef-burger.jpg",
  },
  {
    id: "hot-chilled-citrus-cooler",
    name: "Chilled Citrus Cooler",
    category: "Drinks",
    price: 4.5,
    discountedPrice: 3.15,
    discountPercent: 30,
    badgeText: "30% Off",
    image: "/images/smoky-pepperoni.jpg",
  },
];

const dedupeUniqueDeals = (list = [], fallback = []) => {
  const seen = new Set();
  const unique = [];

  for (const raw of [...list, ...fallback]) {
    if (!raw) continue;
    const dishName =
      typeof raw.name === "string"
        ? raw.name.trim()
        : (raw.name?.en || raw.name?.ar || "").trim();
    const key = dishName.toLowerCase() || String(raw.id);
    if (!key || seen.has(key)) continue;

    seen.add(key);
    const originalPrice = Number(raw.price) || 9.99;
    const discounted =
      Number(raw.discountedPrice) > 0
        ? Number(raw.discountedPrice)
        : Number((originalPrice * 0.75).toFixed(2));
    const discountPct =
      raw.discountPercent ||
      Math.max(15, Math.round(((originalPrice - discounted) / originalPrice) * 100));

    unique.push({
      ...raw,
      id: raw.id || `hot-deal-${unique.length + 1}`,
      name: dishName || "Savora Combo",
      category: raw.category || "Fast Food",
      price: originalPrice,
      discountedPrice: discounted,
      discountPercent: discountPct,
      badgeText: raw.badgeText || `${discountPct}% Off`,
      image: raw.image || "/images/classic-beef-burger.jpg",
    });
  }

  return unique;
};

export default function HotDealsSection({ onAddToCart }) {
  const dispatch = useDispatch();
  const [deals, setDeals] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/menu")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch hot deals");
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data.menu || data.items || data.data || [];
        const hotDeals = getHotDealProducts(list);
        const combined = dedupeUniqueDeals(
          hotDeals.length > 0 ? hotDeals : list,
          FALLBACK_HOT_DEALS
        );
        setDeals(combined);
      })
      .catch(() => {
        setDeals(FALLBACK_HOT_DEALS);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredDeals = useMemo(() => {
    if (selectedCategory === "All") {
      return deals.slice(0, 6);
    }

    const matching = deals.filter(
      (item) =>
        String(item.category || "").toLowerCase() ===
        selectedCategory.toLowerCase()
    );

    if (matching.length > 0) {
      return matching.slice(0, 3);
    }

    return FALLBACK_HOT_DEALS.filter(
      (item) =>
        String(item.category || "").toLowerCase() ===
        selectedCategory.toLowerCase()
    ).slice(0, 3);
  }, [deals, selectedCategory]);

  const handleAdd = (item) => {
    const cartItem = {
      id: item.id,
      name: item.name,
      price: Number(item.discountedPrice ?? item.price) || 0,
      image: item.image || "/images/classic-beef-burger.jpg",
      category: item.category || "Hot Deal",
      quantity: 1,
    };

    dispatch(addToCart(cartItem));
    onAddToCart?.(cartItem);
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section className="space-y-[20px]">
      <div className="mb-6 sm:mb-[32px] flex flex-col gap-[14px] sm:gap-[16px] lg:flex-row lg:items-center lg:justify-between">
        <h2 className="font-['Playfair_Display'] text-[26px] sm:text-[38px] font-bold leading-tight sm:leading-none text-[#1E1E1E]">
          Hot Deals &amp; Combos
        </h2>

        <div className="flex flex-wrap items-center gap-[8px]">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-[6px] rounded-full px-[12px] sm:px-[16px] py-[6px] text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? "bg-[#E35922] text-white shadow-2xs"
                    : "border border-[#EADBC8] bg-white text-[#4A443F] hover:border-[#E35922]/60 hover:text-[#E35922]"
                }`}
              >
                {cat.icon && <span>{cat.icon}</span>}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-[172px] sm:h-[188px] animate-pulse rounded-[16px] bg-[#F3EAE0]"
            />
          ))}
        </div>
      ) : filteredDeals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DFCBB4] bg-[#FFFDF9] p-[24px] text-center text-sm text-[#7A7169]">
          No hot deals in <span className="font-semibold">{selectedCategory}</span>{" "}
          right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-3">
          {filteredDeals.map((item) => {
            const isAdded = addedId === item.id;

            return (
              <div
                key={item.id}
                className="flex min-h-[168px] sm:h-[188px] w-full max-w-full sm:max-w-[408px] items-center gap-3 sm:gap-[16px] rounded-[16px] border border-[#EFE3D5] bg-[#FFFFFF] p-3 sm:p-[16px] shadow-sm transition hover:border-[#E35922]/50"
              >
                <div className="relative h-[142px] sm:h-full w-[114px] sm:w-[144px] shrink-0 overflow-hidden rounded-[12px]">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />

                  <span className="pointer-events-none absolute top-0 left-0 z-20 inline-flex items-center justify-center rounded-tl-[12px] rounded-br-[8px] bg-[#C82311] px-2 sm:px-[10px] py-[4px] sm:py-[5px] text-[10px] sm:text-[11px] font-bold leading-none whitespace-nowrap text-white">
                    {item.badgeText}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <h3 className="line-clamp-2 font-['Playfair_Display'] text-[18px] sm:text-[24px] font-bold leading-[1.15] text-[#1E1E1E]">
                    {item.name}
                  </h3>

                  <p className="mt-1 sm:mt-[8px] text-xs sm:text-sm font-medium text-[#7A7169] line-through">
                    ${Number(item.price).toFixed(2)}
                  </p>

                  <div className="mt-2 sm:mt-[12px] flex items-center justify-between sm:justify-start gap-2 sm:gap-[18px]">
                    <span className="text-[18px] sm:text-[22px] font-extrabold leading-none text-[#E35922] whitespace-nowrap">
                      ${Number(item.discountedPrice).toFixed(2)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAdd(item)}
                      className={`flex h-[34px] sm:h-[36px] w-[66px] sm:w-[79px] shrink-0 items-center justify-center rounded-[8px] border-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        isAdded
                          ? "border-green-600 bg-green-600 text-white"
                          : "border-[#E35922] bg-white text-[#E35922] hover:bg-[#E35922] hover:text-white"
                      }`}
                    >
                      {isAdded ? "Added ✓" : "Add"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}