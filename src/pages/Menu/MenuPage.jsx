import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../helpers/api';
import { MENU_ITEMS } from '../../data/menuData';
import ProductCard from '../../components/ProductCard';
import { addToCart } from '../../redux/cartSlice';

const categories = [
  { id: 'all', label: 'All', emoji: '' },
  { id: 'Fast Food', label: 'Fast Food', emoji: '🍔' },
  { id: 'Appetizers', label: 'Appetizers', emoji: '🍟' },
  { id: 'Baked Goods', label: 'Baked Goods', emoji: '🥐' },
  { id: 'Desserts', label: 'Desserts', emoji: '🍰' },
  { id: 'Drinks', label: 'Drinks', emoji: '🍹' },
];

const INITIAL_VISIBLE_COUNT = 16;

const reviewsToNumber = (r) => {
  const n = parseFloat(String(r).replace(/[^0-9.]/g, '')) || 0;
  return String(r).toUpperCase().includes('K') ? n * 1000 : n;
};

const MenuPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const initialItems = Array.isArray(MENU_ITEMS) ? MENU_ITEMS : [];
  const [products, setProducts] = useState(initialItems);
  const [loading, setLoading] = useState(initialItems.length === 0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  useEffect(() => {
    let active = true;
    api
      .get('/menu')
      .then((response) => {
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.data || response.data?.menu || response.data?.products || [];
        if (active && Array.isArray(list) && list.length > 0) {
          setProducts(list);
        }
      })
      .catch(() => {
        // Keep MENU_ITEMS if backend is offline
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [selectedCategory, appliedSearch, sortBy]);

  const handleSearchSubmit = () => {
    setAppliedSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setAppliedSearch('');
  };

  const filteredProducts = products.filter((product) => {
    const isAll = String(selectedCategory).toLowerCase() === 'all';
    const matchesCategory =
      isAll ||
      String(product.category || '').toLowerCase() ===
        String(selectedCategory).toLowerCase();

    let productNameEn = '';
    let productNameAr = '';

    if (typeof product.name === 'string') {
      productNameEn = product.name;
      productNameAr = product.name;
    } else {
      productNameEn = product.name?.en || '';
      productNameAr = product.name?.ar || '';
    }

    const q = appliedSearch.toLowerCase();
    const matchesSearch =
      !q ||
      productNameEn.toLowerCase().includes(q) ||
      productNameAr.toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'least-popular')
      return reviewsToNumber(a.reviews) - reviewsToNumber(b.reviews);
    if (sortBy === 'price-low') return Number(a.price || 0) - Number(b.price || 0);
    if (sortBy === 'price-high') return Number(b.price || 0) - Number(a.price || 0);
    if (sortBy === 'rating') return Number(b.rating || 0) - Number(a.rating || 0);
    return reviewsToNumber(b.reviews) - reviewsToNumber(a.reviews);
  });

  const visibleProducts = sortedProducts.slice(0, visibleCount);
  const hasMoreProducts = visibleCount < sortedProducts.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + INITIAL_VISIBLE_COUNT);
  };

  const handleAddToCart = (product) => {
    if (!product) return;
    const dishName =
      typeof product.name === 'string'
        ? product.name
        : product.name?.en || product.name?.ar || 'Savora Dish';

    dispatch(
      addToCart({
        id: product.id,
        name: dishName,
        price: Number(product.price) || 0,
        image: product.image || product.img || '/images/classic-beef-burger.jpg',
        category: product.category || '',
        quantity: 1,
      })
    );

    navigate('/cart');
  };

  const handleToggleFavorite = (product) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] bg-[#F7F3E8] px-4">
        <p className="text-lg sm:text-xl font-bold text-savora-orange animate-pulse text-center">
          Loading menu... ⏳
        </p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F7F3E8] py-8 sm:py-15 px-4 sm:px-6 lg:px-8 overflow-x-clip"
      dir="ltr"
    >
      <div className="max-w-[1286px] mx-auto flex flex-col items-center">
        <div className="w-full max-w-[846px] flex flex-col items-center gap-4 sm:gap-[24px] mb-7 sm:mb-10 text-center">
          <h1 className="font-playfair font-bold text-[28px] sm:text-[34px] lg:text-[38px] leading-[110%] lg:leading-[100%] text-savora-black">
            Explore Our Menu
          </h1>

          <div className="w-[120px] sm:w-[163px] h-[4px] sm:h-[5px] bg-savora-orange rounded-full"></div>

          <p className="font-dmsans font-bold text-[16px] sm:text-[20px] lg:text-[24px] leading-[135%] lg:leading-[130%] text-[#525252] px-2">
            Freshly prepared meals crafted with passion, delivered hot to your door.
          </p>
        </div>

        <div className="w-full h-[60px] sm:h-[82px] bg-white rounded-[16px] shadow-[0_4px_12px_0_rgba(0,0,0,0.25)] relative flex items-center px-3 sm:px-6 mb-6 sm:mb-9">
          <button
            onClick={handleClearSearch}
            className="text-gray-400 hover:text-gray-600 focus:outline-none mr-2 sm:mr-4 z-10 transition-colors shrink-0 cursor-pointer"
            type="button"
            aria-label="Clear search"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 sm:h-6 sm:w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <input
            type="text"
            placeholder="Search for burgers, pizza, desserts..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearchSubmit();
              }
            }}
            className="w-full min-w-0 bg-transparent border-none focus:outline-none text-left text-gray-800 placeholder-gray-400 font-dmsans text-[14px] sm:text-[20px] lg:text-[22px] leading-[100%] pr-[92px] sm:pr-36 lg:pr-40"
          />

          <button
            type="button"
            onClick={handleSearchSubmit}
            className="absolute right-2.5 sm:right-4 bg-savora-orange hover:bg-[#cf4d1b] text-white w-[84px] sm:w-[120px] lg:w-[136px] h-[42px] sm:h-[54px] rounded-[12px] sm:rounded-[16px] font-dmsans text-[13px] sm:text-[15px] font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all z-10 shadow-sm cursor-pointer"
          >
            <span>Search</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-3.5 w-3.5 sm:h-4 sm:w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </button>
        </div>

        <div className="w-full max-w-[1286px] flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 xl:gap-[30px] mb-7 sm:mb-8 py-2 xl:py-4">
          <div className="w-full flex items-center justify-start xl:justify-center flex-wrap gap-2.5 sm:gap-[20px] xl:gap-[30px] py-2 px-1">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`group h-[48px] sm:h-[58px] px-4 sm:px-5 rounded-[50px] text-[15px] sm:text-[18px] font-sans font-bold flex items-center justify-center gap-2 sm:gap-3 cursor-pointer border whitespace-nowrap transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-savora-orange/40 shrink-0 ${
                    isActive
                      ? 'bg-savora-orange text-white border-savora-orange shadow-[0_6px_16px_rgba(227,89,34,0.28)]'
                      : 'bg-white text-savora-gray-text border-savora-border/40 hover:border-savora-orange hover:text-savora-black hover:-translate-y-0.5 hover:shadow-xs'
                  }`}
                >
                  {cat.emoji && (
                    <span className="transition-transform duration-200 group-hover:scale-110">
                      {cat.emoji}
                    </span>
                  )}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-[210px] h-[48px] sm:h-[58px] shrink-0 self-end xl:self-auto">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full h-full appearance-none bg-savora-orange text-white font-dmsans font-bold text-[14px] sm:text-[15px] pl-4 sm:pl-5 pr-10 rounded-[16px] cursor-pointer focus:outline-none shadow-[0_4px_12px_0_rgba(0,0,0,0.25)]"
            >
              <option value="popular">Sort by: Popular</option>
              <option value="least-popular">Sort by: Least Popular</option>
              <option value="rating">Sort by: Top Rated</option>
              <option value="price-low">Sort by: Price ↑</option>
              <option value="price-high">Sort by: Price ↓</option>
            </select>
            <svg
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {sortedProducts.length > 0 ? (
          <>
            <div
              className="w-full grid gap-x-5 gap-y-7 sm:gap-x-7 sm:gap-y-10 lg:gap-x-8 lg:gap-y-12"
              style={{
                gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))',
              }}
            >
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>

            {hasMoreProducts && (
              <button
                type="button"
                onClick={handleLoadMore}
                className="mt-12 sm:mt-[100px] w-full max-w-[265px] h-[54px] sm:h-[63px] rounded-[50px] border-2 border-savora-orange bg-transparent text-savora-orange hover:bg-savora-orange hover:text-white font-dmsans font-semibold text-[15px] sm:text-[16px] flex items-center justify-center transition-all cursor-pointer"
              >
                Load More Dishes
              </button>
            )}
          </>
        ) : (
          <div className="text-center py-14 sm:py-20">
            <p className="text-gray-500 font-dmsans text-base sm:text-lg">
              Sorry, no items matched your search 😔
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                handleClearSearch();
              }}
              className="mt-4 text-savora-orange font-dmsans font-bold hover:underline cursor-pointer"
            >
              Show all dishes again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuPage;