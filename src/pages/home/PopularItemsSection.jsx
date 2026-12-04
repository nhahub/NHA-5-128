import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/cartSlice";
import api from "../../helpers/api";
import { MENU_ITEMS } from "../../data/menuData";
import ProductCard from "../../components/ProductCard";

const reviewsToNumber = (r) => {
  const n = parseFloat(String(r).replace(/[^0-9.]/g, "")) || 0;
  return String(r).toUpperCase().includes("K") ? n * 1000 : n;
};

const PopularItemsSection = ({ activeCategory = "All", onViewAll }) => {
  const dispatch = useDispatch();
  const initialItems = Array.isArray(MENU_ITEMS) ? MENU_ITEMS : [];
  const [products, setProducts] = useState(initialItems);

  useEffect(() => {
    let active = true;
    api
      .get("/menu")
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.menu || res.data?.items || [];
        if (active && list.length > 0) {
          setProducts(list);
        }
      })
      .catch(() => {
        // Fallback to MENU_ITEMS
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredItems = products.filter((item) => {
    if (!activeCategory || activeCategory === "All") return true;
    return item.category === activeCategory;
  });

  const popularItems = [...filteredItems]
    .sort((a, b) => reviewsToNumber(b.reviews) - reviewsToNumber(a.reviews))
    .slice(0, 8);

  const handleAddToCart = (product) => {
    const dishName =
      typeof product.name === "string"
        ? product.name
        : product.name?.en || product.name?.ar || "Savora Dish";

    const price = Number((Number(product.price) || 0).toFixed(2));

    dispatch(
      addToCart({
        id: product.id,
        name: dishName,
        price,
        image: product.image || "/images/classic-beef-burger.jpg",
        category: product.category || "",
        quantity: 1,
      })
    );
  };

  const handleToggleFavorite = (product) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  return (
    <section className="w-full px-4 sm:px-6 md:px-10 lg:px-30 mt-8 sm:mt-10 overflow-x-clip" dir="ltr">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-7">
        <div className="inline-flex items-center mt-6 sm:mt-10 gap-2 bg-savora-amber/20 px-3.5 py-1.5 rounded-full mb-3 sm:mb-5">
          <span className="w-2 h-2 rounded-full bg-savora-amber shrink-0"></span>
          <span className="font-sans text-[15px] sm:text-[18px] font-medium text-savora-amber leading-none">
            Popular Items
          </span>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1.5 font-dmsans font-bold text-[14px] sm:text-[15px] text-savora-amber hover:underline cursor-pointer shrink-0"
        >
          <span>View All</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {popularItems.length > 0 ? (
        <div
          className="w-full grid gap-5 sm:gap-7"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(235px, 1fr))",
          }}
        >
          {popularItems.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <p className="text-center py-10 font-dmsans text-[#525252]">
          No popular items in this category right now.
        </p>
      )}
    </section>
  );
};

export default PopularItemsSection;