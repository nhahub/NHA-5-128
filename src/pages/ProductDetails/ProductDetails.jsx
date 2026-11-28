import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowLeft } from "lucide-react";
import { addToCart } from "../../redux/cartSlice";
import api from "../../helpers/api";
import { MENU_ITEMS } from "../../data/menuData";
import ProductCard from "../../components/ProductCard";

const DEFAULT_OPTIONS = {
  sizes: [{ id: "regular", label: "Regular", extraPrice: 0 }],
  toppings: [],
  details: {
    ingredientsTitle: "Fresh Quality Ingredients",
    ingredientsText:
      "Prepared fresh daily with carefully selected ingredients and authentic flavors.",
    nutrition: [
      { label: "Calories", value: "420 kcal" },
      { label: "Protein", value: "18g" },
      { label: "Carbs", value: "36g" },
      { label: "Fat", value: "21g" },
    ],
    reviewsSummary: "4.8 out of 5 based on verified customer orders.",
    sampleReviews: [
      { author: "Omar H.", comment: "Super fresh and arrived hot!" },
      { author: "Salma M.", comment: "Great portion size and rich flavor." },
    ],
  },
};

const OPTIONS_BY_CATEGORY = {
  "Fast Food": {
    sizes: [
      { id: "regular", label: "Regular", extraPrice: 0 },
      { id: "double", label: "Double (+$2.50)", extraPrice: 2.5 },
      { id: "combo", label: "Combo Meal (+$4.00)", extraPrice: 4.0 },
    ],
    toppings: [
      { id: "cheese", label: "Extra Cheddar Cheese (+$1.00)", price: 1.0 },
      { id: "bacon", label: "Crispy Beef Bacon (+$1.50)", price: 1.5 },
      { id: "onions", label: "Caramelized Onions (+$0.75)", price: 0.75 },
    ],
    details: {
      ingredientsTitle: "Pure Quality Ingredients",
      ingredientsText:
        "Crafted fresh daily using 100% premium local beef, authentic aged cheddar cheese, hand-sliced crispy beef bacon, and organic crisp vegetables, all embraced by our signature toasted artisan brioche bun. No artificial additives or preservatives.",
      nutrition: [
        { label: "Calories", value: "640 kcal" },
        { label: "Protein", value: "32g" },
        { label: "Carbs", value: "44g" },
        { label: "Fat", value: "36g" },
      ],
      reviewsSummary: "4.9 average rating from burger & pizza lovers.",
      sampleReviews: [
        { author: "Karim A.", comment: "Juicy patty and toasted bun every single time." },
        { author: "Nour E.", comment: "Combo meal is totally worth it!" },
      ],
    },
  },
  Appetizers: {
    sizes: [
      { id: "regular", label: "Regular", extraPrice: 0 },
      { id: "large", label: "Large (+$2.00)", extraPrice: 2.0 },
    ],
    toppings: [
      { id: "dip", label: "Extra Dipping Sauce (+$0.75)", price: 0.75 },
      { id: "cheese", label: "Melted Cheese (+$1.00)", price: 1.0 },
    ],
    details: {
      ingredientsTitle: "Crisp & Fresh Starters",
      ingredientsText:
        "Made to order using crisp seasonal produce, house-made sauces, and golden fried or baked finishes for the ideal opening bite.",
      nutrition: [
        { label: "Calories", value: "380 kcal" },
        { label: "Protein", value: "12g" },
        { label: "Carbs", value: "34g" },
        { label: "Fat", value: "20g" },
      ],
      reviewsSummary: "4.7 average rating for starters & sides.",
      sampleReviews: [
        { author: "Youssef T.", comment: "Crispy outside and warm inside." },
        { author: "Mona R.", comment: "Pairs great with any main dish." },
      ],
    },
  },
  "Baked Goods": {
    sizes: [
      { id: "single", label: "Single", extraPrice: 0 },
      { id: "box-3", label: "Box of 3 (+$5.50)", extraPrice: 5.5 },
      { id: "box-6", label: "Box of 6 (+$10.00)", extraPrice: 10.0 },
    ],
    toppings: [
      { id: "chocolate", label: "Chocolate Drizzle (+$1.00)", price: 1.0 },
      { id: "nuts", label: "Roasted Nuts (+$1.25)", price: 1.25 },
    ],
    details: {
      ingredientsTitle: "Oven-Fresh Bakery Craft",
      ingredientsText:
        "Baked every morning using cultured butter, unbleached flour, and slow fermentation for delicate layers and rich aroma.",
      nutrition: [
        { label: "Calories", value: "310 kcal" },
        { label: "Protein", value: "7g" },
        { label: "Carbs", value: "38g" },
        { label: "Fat", value: "15g" },
      ],
      reviewsSummary: "4.8 average rating for morning pastries.",
      sampleReviews: [
        { author: "Heba S.", comment: "So flaky and buttery, tastes fresh from the oven." },
        { author: "Tariq Z.", comment: "Box of 6 is great for sharing." },
      ],
    },
  },
  Desserts: {
    sizes: [
      { id: "regular", label: "Regular", extraPrice: 0 },
      { id: "large", label: "Large (+$2.50)", extraPrice: 2.5 },
    ],
    toppings: [
      { id: "ice-cream", label: "Vanilla Ice Cream Scoop (+$1.50)", price: 1.5 },
      { id: "caramel", label: "Caramel / Chocolate Sauce (+$0.75)", price: 0.75 },
    ],
    details: {
      ingredientsTitle: "Sweet Indulgence Ingredients",
      ingredientsText:
        "Crafted with rich cocoa, real cream, and balanced sweetness to finish your meal on a memorable note.",
      nutrition: [
        { label: "Calories", value: "490 kcal" },
        { label: "Protein", value: "8g" },
        { label: "Carbs", value: "58g" },
        { label: "Fat", value: "24g" },
      ],
      reviewsSummary: "4.9 average rating for desserts.",
      sampleReviews: [
        { author: "Laila K.", comment: "Rich chocolate flavor without being overly sweet." },
        { author: "Adham N.", comment: "Adding ice cream makes it even better." },
      ],
    },
  },
  Drinks: {
    sizes: [
      { id: "small", label: "Small", extraPrice: 0 },
      { id: "medium", label: "Medium (+$1.00)", extraPrice: 1.0 },
      { id: "large", label: "Large (+$1.75)", extraPrice: 1.75 },
    ],
    toppings: [
      { id: "ice", label: "Extra Ice (+$0.25)", price: 0.25 },
      { id: "cream", label: "Whipped Cream (+$0.75)", price: 0.75 },
    ],
    details: {
      ingredientsTitle: "Refreshing & Chilled Selection",
      ingredientsText:
        "Prepared with fresh fruits, roasted beans, or chilled infusions served ice-cold for instant refreshment.",
      nutrition: [
        { label: "Calories", value: "180 kcal" },
        { label: "Protein", value: "4g" },
        { label: "Carbs", value: "28g" },
        { label: "Fat", value: "5g" },
      ],
      reviewsSummary: "4.8 average rating for beverages.",
      sampleReviews: [
        { author: "Rana G.", comment: "Super refreshing and well-balanced." },
        { author: "Mostafa W.", comment: "Large size is ideal for hot days." },
      ],
    },
  },
};

export default function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [mainImage, setMainImage] = useState("");

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [specialRequest, setSpecialRequest] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("ingredients");

  const goToMenu = () => {
    navigate("/menu");
  };

  useEffect(() => {
    let active = true;
    setProduct(null);

    const applyItem = (item, allList = MENU_ITEMS) => {
      if (!active || !item) return;
      setProduct(item);
      setMainImage(item.image || "/images/classic-beef-burger.jpg");

      const catOptions = item.sizes?.length
        ? { sizes: item.sizes, toppings: item.toppings || [] }
        : OPTIONS_BY_CATEGORY[item.category] || DEFAULT_OPTIONS;

      setSelectedSize(catOptions.sizes[0]?.id || "");
      setSelectedToppings([]);
      setSpecialRequest("");
      setQuantity(1);
      setActiveTab("ingredients");

      const allItems = Array.isArray(allList) ? allList : [];
      const sameCategory = allItems.filter(
        (p) => p.id !== item.id && p.category === item.category
      );
      const others = allItems.filter(
        (p) => p.id !== item.id && p.category !== item.category
      );
      setRelatedProducts([...sameCategory, ...others].slice(0, 4));
    };

    api
      .get(`/menu/${id}`)
      .then((res) => {
        const item = res.data;
        api
          .get("/menu")
          .then((allRes) => {
            const allItems = Array.isArray(allRes.data) ? allRes.data : MENU_ITEMS;
            applyItem(item, allItems);
          })
          .catch(() => applyItem(item, MENU_ITEMS));
      })
      .catch(() => {
        const fallback =
          MENU_ITEMS.find((p) => String(p.id) === String(id)) || MENU_ITEMS[0];
        applyItem(fallback, MENU_ITEMS);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (!product) return <p className="py-[80px] text-center">Loading...</p>;

  const name =
    typeof product.name === "string" ? product.name : product.name?.en || "";
  const description =
    typeof product.description === "string"
      ? product.description
      : product.description?.en || "";

  const images = (product.gallery || [])
    .filter((img) => img !== product.image)
    .slice(0, 3);

  const currentConfig = OPTIONS_BY_CATEGORY[product.category] || DEFAULT_OPTIONS;
  const sizes = product.sizes?.length ? product.sizes : currentConfig.sizes;
  const toppings = product.toppings?.length
    ? product.toppings
    : currentConfig.toppings;
  const detailsData = currentConfig.details;

  const toggleTopping = (toppingId) => {
    setSelectedToppings((prev) =>
      prev.includes(toppingId)
        ? prev.filter((item) => item !== toppingId)
        : [...prev, toppingId]
    );
  };

  const basePrice = Number(product.price) || 0;
  const sizeObj = sizes.find((s) => s.id === selectedSize) || sizes[0];
  const sizeExtra = sizeObj ? Number(sizeObj.extraPrice) || 0 : 0;

  const toppingsTotal = selectedToppings.reduce((sum, tId) => {
    const found = toppings.find((t) => t.id === tId);
    return sum + (found ? Number(found.price) || 0 : 0);
  }, 0);

  const unitPrice = Number((basePrice + sizeExtra + toppingsTotal).toFixed(2));
  const totalPrice = (unitPrice * quantity).toFixed(2);

  const handleAddToCart = (customProduct = null) => {
    if (customProduct) {
      const relatedName =
        typeof customProduct.name === "string"
          ? customProduct.name
          : customProduct.name?.en || "Savora Dish";

      dispatch(
        addToCart({
          id: customProduct.id,
          name: relatedName,
          price: Number(customProduct.price) || 0,
          image: customProduct.image || "/images/classic-beef-burger.jpg",
          category: customProduct.category || "",
          quantity: 1,
        })
      );
      navigate("/cart");
      return;
    }

    const variantParts = [
      sizeObj?.label,
      ...selectedToppings.map((tId) => toppings.find((t) => t.id === tId)?.label),
      specialRequest.trim() ? `Note: ${specialRequest.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" • ");

    dispatch(
      addToCart({
        id: `${product.id}-${selectedSize || "default"}-${selectedToppings.join("_")}-${specialRequest.trim()}`,
        name: variantParts ? `${name} (${variantParts})` : name,
        price: unitPrice,
        image: mainImage || product.image || "/images/classic-beef-burger.jpg",
        category: product.category || "",
        quantity,
      })
    );
    navigate("/cart");
  };

  return (
    <div
      className="min-h-screen overflow-x-clip bg-[#F7F3E8] px-[16px] py-[35px] sm:px-[24px] lg:px-[32px]"
      dir="ltr"
    >
      <div className="mx-auto w-full max-w-[1286px]">
        <div className="savora-back-row">
          <button
            type="button"
            className="savora-back-btn"
            onClick={goToMenu}
          >
            <ArrowLeft size={16} strokeWidth={2.2} />
            <span>Back to Menu</span>
          </button>
        </div>

        <div className="mt-[15px] flex flex-col items-start gap-[32px] md:flex-row lg:gap-[48px]">
          <div className="w-full md:w-1/2">
            <img
              src={mainImage}
              alt={name}
              className="h-[320px] w-full rounded-[24px] object-cover shadow-md sm:h-[430px]"
            />

            <div className="mt-[16px] grid grid-cols-3 gap-[12px] sm:gap-[16px]">
              {images.map((img, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setMainImage(img)}
                  className={`h-[85px] cursor-pointer overflow-hidden rounded-[18px] border-2 transition-all sm:h-[115px] ${
                    mainImage === img
                      ? "scale-[1.02] border-savora-orange"
                      : "border-transparent opacity-85 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${name} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex w-full flex-col text-left md:w-1/2">
            <h1 className="font-playfair text-[28px] font-bold leading-tight text-[#1E1E1E] sm:text-[36px]">
              {name}
            </h1>

            <p className="mt-[8px] font-dmsans text-[14px] leading-relaxed text-[#525252] sm:text-[15px]">
              {description}
            </p>

            <p className="mt-[12px] font-dmsans text-[24px] font-bold text-savora-orange sm:text-[26px]">
              ${basePrice.toFixed(2)}
            </p>

            {sizes.length > 0 && (
              <div className="mt-[24px]">
                <h2 className="mb-[12px] font-dmsans text-[15px] font-bold text-[#1E1E1E]">
                  Choose Size
                </h2>

                <div className="flex flex-wrap gap-[12px]">
                  {sizes.map((size) => {
                    const isActive = selectedSize === size.id;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => setSelectedSize(size.id)}
                        className={`cursor-pointer rounded-[10px] px-[16px] py-[8px] font-dmsans text-[13px] font-semibold transition-all ${
                          isActive
                            ? "bg-savora-orange text-white shadow-sm"
                            : "bg-[#EFECE4] text-[#1E1E1E] hover:bg-[#e5e0d5]"
                        }`}
                      >
                        {size.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {toppings.length > 0 && (
              <div className="mt-[24px]">
                <h2 className="mb-[12px] font-dmsans text-[15px] font-bold text-[#1E1E1E]">
                  Extra Toppings (Optional)
                </h2>

                <div className="flex flex-col gap-[10px]">
                  {toppings.map((topping) => {
                    const isChecked = selectedToppings.includes(topping.id);
                    return (
                      <label
                        key={topping.id}
                        className="flex cursor-pointer select-none items-center gap-[12px] font-dmsans text-[14px] text-[#333333]"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleTopping(topping.id)}
                          className="h-[16px] w-[16px] cursor-pointer rounded accent-savora-orange"
                        />
                        <span>{topping.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-[24px]">
              <textarea
                rows={3}
                value={specialRequest}
                onChange={(e) => setSpecialRequest(e.target.value)}
                placeholder="Any special requests? (e.g., no pickles, sauce on the side)..."
                className="w-full resize-none rounded-[14px] border border-[#E5E0D5] bg-white p-[14px] font-dmsans text-[13px] text-[#1E1E1E] placeholder-gray-400 focus:border-savora-orange focus:outline-none"
              />
            </div>

            <div className="mt-[24px] flex flex-col items-stretch gap-[12px] sm:flex-row sm:items-center sm:gap-[16px]">
              <div className="flex h-[48px] w-full shrink-0 items-center justify-between rounded-[12px] bg-[#EFECE4] px-[12px] sm:w-[115px]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
                  className="flex h-[28px] w-[28px] cursor-pointer items-center justify-center text-lg font-bold text-[#1E1E1E] hover:text-savora-orange"
                >
                  −
                </button>
                <span className="font-dmsans text-[15px] font-bold text-[#1E1E1E]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-[28px] w-[28px] cursor-pointer items-center justify-center text-lg font-bold text-[#1E1E1E] hover:text-savora-orange"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAddToCart()}
                className="h-[48px] flex-1 cursor-pointer rounded-[12px] bg-savora-orange px-[20px] font-dmsans text-[14px] font-bold text-white shadow-sm transition-all hover:bg-[#cf4d1b] active:scale-[0.99]"
              >
                Add to Cart - ${totalPrice}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-[48px] sm:mt-[56px]">
          <div className="mb-[20px] grid grid-cols-3 gap-[8px] sm:gap-[16px]">
            {[
              { id: "ingredients", label: "Ingredients" },
              { id: "nutrition", label: "Nutrition" },
              { id: "reviews", label: "Reviews" },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-[10px] px-[12px] py-[10px] font-dmsans text-[13px] font-semibold transition-all sm:py-[12px] sm:text-[15px] ${
                    isActive
                      ? "bg-[#EFE2CE] text-[#1E1E1E] shadow-xs"
                      : "bg-transparent text-[#525252] hover:bg-[#EFECE4]/60"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-[16px] border border-[#EFECE4] bg-white p-[20px] text-left shadow-xs sm:p-[32px]">
            {activeTab === "ingredients" && (
              <div>
                <h3 className="mb-[8px] font-playfair text-[20px] font-bold text-[#1E1E1E] sm:text-[24px]">
                  {detailsData.ingredientsTitle}
                </h3>
                <p className="font-dmsans text-[14px] leading-relaxed text-[#525252] sm:text-[15px]">
                  {detailsData.ingredientsText}
                </p>
              </div>
            )}

            {activeTab === "nutrition" && (
              <div>
                <h3 className="mb-[16px] font-playfair text-[20px] font-bold text-[#1E1E1E] sm:text-[24px]">
                  Nutrition Facts
                </h3>
                <div className="grid grid-cols-2 gap-[12px] sm:grid-cols-4 sm:gap-[16px]">
                  {detailsData.nutrition.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-[12px] bg-[#F7F3E8] p-[14px] text-center"
                    >
                      <p className="font-dmsans text-xs text-[#525252]">
                        {item.label}
                      </p>
                      <p className="mt-[4px] font-dmsans text-base font-bold text-[#1E1E1E] sm:text-lg">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div>
                <h3 className="mb-[8px] font-playfair text-[20px] font-bold text-[#1E1E1E] sm:text-[24px]">
                  Customer Reviews
                </h3>
                <p className="mb-[16px] font-dmsans text-sm text-[#525252]">
                  {detailsData.reviewsSummary}
                </p>
                <div className="flex flex-col gap-[12px]">
                  {detailsData.sampleReviews.map((rev, idx) => (
                    <div
                      key={idx}
                      className="rounded-[12px] bg-[#F7F3E8] p-[14px] font-dmsans"
                    >
                      <p className="text-sm font-bold text-[#1E1E1E]">
                        {rev.author}
                      </p>
                      <p className="mt-[4px] text-xs text-[#525252] sm:text-sm">
                        “{rev.comment}”
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="mt-[56px] sm:mt-[64px]">
            <h2 className="mb-[32px] text-center font-playfair text-[26px] font-bold text-[#1E1E1E] sm:mb-[40px] sm:text-[32px]">
              You May Also Love
            </h2>

            <div className="grid grid-cols-1 gap-[24px] sm:grid-cols-2 sm:gap-[28px] lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}