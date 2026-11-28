import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, Plus, Star } from "lucide-react";

export default function ProductCard({ product, onAddToCart, onToggleFavorite }) {
  const [liked, setLiked] = useState(Boolean(product?.isFavorite));

  useEffect(() => {
    setLiked(Boolean(product?.isFavorite));
  }, [product?.isFavorite]);

  if (!product) return null;

  const title =
    typeof product.name === "string"
      ? product.name
      : product.name?.en || product.name?.ar || "Savora Dish";

  const description =
    typeof product.description === "string"
      ? product.description
      : product.description?.en || product.description?.ar || "";

  const price = Number(product.price || 0).toFixed(2);
  const rating = product.rating || "4.8";
  const reviews = product.reviews || "1.2K+";
  const badgeText = product.badge || (product.popular ? "Popular" : "");

  const handleHeartClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nextState = !liked;
    setLiked(nextState);
    if (onToggleFavorite) {
      onToggleFavorite({ ...product, isFavorite: nextState });
    }
  };

  const handleAddClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group relative h-[340px] rounded-[28px] overflow-hidden shadow-[0_10px_24px_rgba(0,0,0,0.12)] flex flex-col justify-between p-5 text-white transition-transform duration-300 hover:-translate-y-1"
    >
      <img
        src={product.image || "/images/classic-beef-burger.jpg"}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(18,14,12,0.22) 0%, rgba(18,14,12,0.55) 55%, rgba(18,14,12,0.92) 100%)",
        }}
      />

      {/* Top Row: Badge & Favorite Heart */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        {badgeText ? (
          <span className="inline-flex items-center gap-1 bg-savora-orange text-white font-dmsans font-bold text-xs px-3 py-1 rounded-full shadow-xs">
            <span>★</span>
            <span>{badgeText}</span>
          </span>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={handleHeartClick}
          aria-label="Toggle favorite"
          className="p-1 flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
        >
          <Heart
            size={22}
            strokeWidth={2.2}
            className={
              liked
                ? "fill-savora-orange text-savora-orange"
                : "fill-transparent text-white hover:text-savora-orange"
            }
          />
        </button>
      </div>

      {/* Bottom Row: Info & Add Button */}
      <div className="relative z-10 flex items-end justify-between gap-3 text-left">
        <div className="min-w-0">
          <h3 className="font-playfair font-bold text-xl leading-snug !text-white truncate">
            {title}
          </h3>

          {description && (
            <p className="font-dmsans text-xs text-white/85 line-clamp-2 mt-1">
              {description}
            </p>
          )}

          <div className="flex items-center gap-1.5 mt-2 text-xs font-dmsans text-white/90">
            <Star size={14} className="fill-yellow-400 text-yellow-400 shrink-0" />
            <span className="font-semibold">{rating}</span>
            <span className="text-white/75">({reviews})</span>
          </div>

          <p className="font-dmsans font-bold text-lg text-white mt-1.5">
            ${price}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddClick}
          aria-label={`Add ${title} to cart`}
          className="w-10 h-10 rounded-full bg-savora-orange hover:bg-[#cf4d1b] active:scale-95 text-white flex items-center justify-center shrink-0 shadow-md transition-all cursor-pointer"
        >
          <Plus size={20} strokeWidth={2.5} />
        </button>
      </div>
    </Link>
  );
}