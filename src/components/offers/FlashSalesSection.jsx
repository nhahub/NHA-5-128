import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/cartSlice";
import { getHotDealProducts } from "../../helpers/offersHelper";

const FLASH_DURATION_MS = (1 * 60 + 32) * 60 * 1000;

const FALLBACK_FLASH_ITEMS = [
  {
    id: "flash-classic-burger",
    name: "Classic Beef Burger",
    category: "Fast Food",
    price: 7.99,
    discountedPrice: 3.99,
    discountPercent: 50,
    badgeText: "50% Off",
    image: "/images/classic-beef-burger.jpg",
  },
  {
    id: "flash-smoky-pepperoni",
    name: "Smoky Pepperoni Pizza",
    category: "Fast Food",
    price: 12.99,
    discountedPrice: 6.5,
    discountPercent: 50,
    badgeText: "50% Off",
    image: "/images/smoky-pepperoni.jpg",
  },
  {
    id: "flash-butter-croissant",
    name: "Golden Butter Croissant",
    category: "Baked Goods",
    price: 4.99,
    discountedPrice: 2.5,
    discountPercent: 50,
    badgeText: "50% Off",
    image: "/images/butter-croissant.jpg",
  },
];

const getRemainingHoursMinutes = (endMs) => {
  const diff = Math.max(0, endMs - Date.now());
  const totalMinutes = Math.ceil(diff / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return { diff, hours, minutes };
};

const dedupeUniqueItems = (list = [], fallback = []) => {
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
        : Number((originalPrice * 0.5).toFixed(2));
    const discountPct =
      raw.discountPercent ||
      Math.max(10, Math.round(((originalPrice - discounted) / originalPrice) * 100));

    unique.push({
      ...raw,
      id: raw.id || `flash-${unique.length + 1}`,
      name: dishName || "Savora Dish",
      price: originalPrice,
      discountedPrice: discounted,
      discountPercent: discountPct,
      badgeText: raw.badgeText || `${discountPct}% Off`,
      image: raw.image || "/images/classic-beef-burger.jpg",
    });
  }

  return unique;
};

export default function FlashSalesSection({
  onAddToCart,
  durationMs = FLASH_DURATION_MS,
}) {
  const dispatch = useDispatch();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState(null);

  const [endMs, setEndMs] = useState(() => Date.now() + durationMs);
  const [timeLeft, setTimeLeft] = useState(() =>
    getRemainingHoursMinutes(endMs)
  );

  useEffect(() => {
    const syncCountdown = () => {
      const current = getRemainingHoursMinutes(endMs);
      if (current.diff <= 0) {
        const nextEnd = Date.now() + durationMs;
        setEndMs(nextEnd);
        setTimeLeft(getRemainingHoursMinutes(nextEnd));
      } else {
        setTimeLeft(current);
      }
    };

    syncCountdown();
    const interval = setInterval(syncCountdown, 1000);
    return () => clearInterval(interval);
  }, [endMs, durationMs]);

  useEffect(() => {
    fetch("http://localhost:5000/api/menu")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : data.menu || data.items || data.data || [];
        const flashItems = getHotDealProducts(list);
        const combined = dedupeUniqueItems(
          flashItems.length > 0 ? flashItems : list,
          FALLBACK_FLASH_ITEMS
        );
        setItems(combined.slice(0, 3));
      })
      .catch(() => {
        setItems(FALLBACK_FLASH_ITEMS);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleAdd = (product) => {
    const cartItem = {
      id: product.id,
      name: product.name,
      price: Number(product.discountedPrice ?? product.price) || 0,
      image: product.image || "/images/classic-beef-burger.jpg",
      category: product.category || "Flash Sale",
      quantity: 1,
    };

    dispatch(addToCart(cartItem));
    onAddToCart?.(cartItem);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  const formatTwoDigits = (num) => String(num).padStart(2, "0");

  return (
    <section className="space-y-[20px]">
      <div className="mb-6 sm:mb-[32px] flex flex-wrap items-center justify-between gap-[12px]">
        <h2 className="flex items-center gap-[6px] font-['Playfair_Display'] text-[24px] sm:text-[38px] font-bold leading-tight sm:leading-none text-[#1E1E1E]">
          <span>🔥</span>
          <span>Flash Sales: Happy Hour Deals</span>
        </h2>

        <div className="inline-flex items-center gap-[6px] rounded-full bg-[#FCE8D8] px-[12px] sm:px-[14px] py-[4px] text-xs font-semibold text-[#C85A28]">
          <span>🕒</span>
          <span>
            Ends in {formatTwoDigits(timeLeft.hours)}h :{" "}
            {formatTwoDigits(timeLeft.minutes)}m
          </span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-[16px] md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-[172px] sm:h-[188px] animate-pulse rounded-[16px] bg-[#F3EAE0]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="py-[24px] text-center text-sm text-[#9A9088]">
          No flash sale products available right now.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-[16px] md:grid-cols-3">
          {items.map((product) => {
            const isAdded = addedId === product.id;

            return (
              <div
                key={product.id}
                className="flex min-h-[168px] sm:h-[188px] w-full max-w-full sm:max-w-[408px] items-center gap-3 sm:gap-[16px] rounded-[16px] border border-[#EFE3D5] bg-[#FFFFFF] p-3 sm:p-[16px] shadow-sm transition hover:border-[#E35922]/50"
              >
                <div className="relative h-[142px] sm:h-full w-[114px] sm:w-[144px] shrink-0 overflow-hidden rounded-[12px]">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />

                  <span className="pointer-events-none absolute top-0 left-0 z-20 inline-flex items-center justify-center rounded-tl-[12px] rounded-br-[8px] bg-[#C82311] px-2 sm:px-[10px] py-[4px] sm:py-[5px] text-[10px] sm:text-[11px] font-bold leading-none whitespace-nowrap text-white">
                    {product.badgeText}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <h3 className="line-clamp-2 font-['Playfair_Display'] text-[18px] sm:text-[24px] font-bold leading-[1.15] text-[#1E1E1E]">
                    {product.name}
                  </h3>

                  <p className="mt-[6px] sm:mt-[8px] text-xs sm:text-sm font-medium text-[#7A7169] line-through">
                    ${Number(product.price).toFixed(2)}
                  </p>

                  <div className="mt-[10px] sm:mt-[12px] flex flex-wrap items-center gap-2.5 sm:gap-[18px]">
                    <span className="text-[19px] sm:text-[22px] font-extrabold leading-none text-[#E35922]">
                      ${Number(product.discountedPrice).toFixed(2)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAdd(product)}
                      className={`flex h-[34px] sm:h-[36px] w-[70px] sm:w-[79px] shrink-0 items-center justify-center rounded-[8px] border-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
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