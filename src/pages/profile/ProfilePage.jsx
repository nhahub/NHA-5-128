import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/cartSlice";

import {
  User,
  Package,
  MapPin,
  CreditCard,
  Heart,
  RefreshCw,
  LogOut,
  Mail,
  Phone,
  Check,
  Mars,
  Venus,
  ShoppingBag,
  Trash2,
  Star,
  Clock,
} from "lucide-react";

const DEFAULT_FAVORITES = [
  {
    id: "classic-beef-burger",
    name: "Classic Beef Burger",
    price: 8.99,
    rating: "4.8",
    category: "Fast Food",
    image: "/images/classic-beef-burger.jpg",
  },
  {
    id: "butter-croissant",
    name: "Butter Croissant",
    price: 4.5,
    rating: "4.9",
    category: "Baked Goods",
    image: "/images/butter-croissant.jpg",
  },
];

const getInitialProfile = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("savoraUser") || "null");

    if (!saved) return null;

    const fallbackName = saved.email ? saved.email.split("@")[0] : "";
    const fullName = saved.fullName || fallbackName;
    const parts = fullName.trim().split(/\s+/);

    return {
      fullName,
      firstName: saved.firstName || parts[0] || "",
      lastName: saved.lastName || parts.slice(1).join(" ") || "",
      email: saved.email || "",
      phone: saved.phone || "",
      gender: saved.gender || "",
      dob: saved.dob || "",
      address: saved.address || "",
      avatar: saved.avatar || "",
      password: saved.password || "",
    };
  } catch {
    return null;
  }
};

const getSavedFavorites = () => {
  try {
    const rawFavs =
      localStorage.getItem("savoraFavorites") || localStorage.getItem("favorites");

    if (rawFavs !== null) {
      const parsed = JSON.parse(rawFavs);
      if (Array.isArray(parsed)) return parsed;
    }

    const savedUser = JSON.parse(localStorage.getItem("savoraUser") || "null");
    if (Array.isArray(savedUser?.favorites)) {
      return savedUser.favorites;
    }

    localStorage.setItem("savoraFavorites", JSON.stringify(DEFAULT_FAVORITES));
    return DEFAULT_FAVORITES;
  } catch {
    return DEFAULT_FAVORITES;
  }
};

const getSavedOrders = () => {
  try {
    const rawOrders = localStorage.getItem("savoraOrders");
    if (rawOrders) {
      const parsed = JSON.parse(rawOrders);
      if (Array.isArray(parsed)) return parsed;
    }

    const savedUser = JSON.parse(localStorage.getItem("savoraUser") || "null");
    if (Array.isArray(savedUser?.orders)) {
      return savedUser.orders;
    }

    return [];
  } catch {
    return [];
  }
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState("personal");
  const [savedNotice, setSavedNotice] = useState(false);
  const [formData, setFormData] = useState(getInitialProfile);
  const [favorites, setFavorites] = useState(getSavedFavorites);
  const [orders, setOrders] = useState(getSavedOrders);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const queryTab = params.get("tab");
    const stateTab = location.state?.activeTab;
    const requestedTab = queryTab || stateTab;

    const validTabs = ["personal", "orders", "addresses", "payment", "favorites"];
    if (requestedTab && validTabs.includes(requestedTab)) {
      setActiveTab(requestedTab);
    }
  }, [location.search, location.state]);

  const persistFavorites = useCallback((nextFavs) => {
    setFavorites(nextFavs);
    try {
      localStorage.setItem("savoraFavorites", JSON.stringify(nextFavs));
      const savedUser = JSON.parse(localStorage.getItem("savoraUser") || "null");
      if (savedUser) {
        localStorage.setItem(
          "savoraUser",
          JSON.stringify({ ...savedUser, favorites: nextFavs })
        );
      }
      window.dispatchEvent(new Event("savoraFavoritesChange"));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const syncProfile = () => {
      const latest = getInitialProfile();

      if (!latest) {
        navigate("/signin");
      } else {
        setFormData(latest);
      }
    };

    const syncFavorites = () => {
      setFavorites(getSavedFavorites());
    };

    const syncOrders = () => {
      setOrders(getSavedOrders());
    };

    if (!formData) {
      navigate("/signin");
    }

    window.addEventListener("storage", syncProfile);
    window.addEventListener("storage", syncFavorites);
    window.addEventListener("storage", syncOrders);
    window.addEventListener("savoraAuthChange", syncProfile);
    window.addEventListener("savoraFavoritesChange", syncFavorites);
    window.addEventListener("savoraOrdersChange", syncOrders);

    return () => {
      window.removeEventListener("storage", syncProfile);
      window.removeEventListener("storage", syncFavorites);
      window.removeEventListener("storage", syncOrders);
      window.removeEventListener("savoraAuthChange", syncProfile);
      window.removeEventListener("savoraFavoritesChange", syncFavorites);
      window.removeEventListener("savoraOrdersChange", syncOrders);
    };
  }, [navigate, formData]);

  if (!formData) return null;

  const displayName =
    `${formData.firstName} ${formData.lastName}`.trim() ||
    formData.fullName ||
    formData.email.split("@")[0];

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (savedNotice) setSavedNotice(false);
  };

  const handleSaveChanges = (e) => {
    e.preventDefault();

    const combinedName =
      `${formData.firstName} ${formData.lastName}`.trim() ||
      formData.fullName;

    const updatedUser = {
      ...formData,
      fullName: combinedName,
      favorites,
    };

    localStorage.setItem("savoraUser", JSON.stringify(updatedUser));

    setFormData(updatedUser);

    window.dispatchEvent(new Event("savoraAuthChange"));

    setSavedNotice(true);

    setTimeout(() => {
      setSavedNotice(false);
    }, 3000);
  };

  const handleCancel = () => {
    const latest = getInitialProfile();

    if (latest) {
      setFormData(latest);
    }

    setSavedNotice(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("savoraUser");

    window.dispatchEvent(new Event("savoraAuthChange"));

    navigate("/");
  };

  const handleRemoveFavorite = (id) => {
    const nextFavs = favorites.filter((item) => item.id !== id);
    persistFavorites(nextFavs);
  };

  const handleAddFavoriteToCart = (item) => {
    const dishName =
      typeof item.name === "string"
        ? item.name
        : item.name?.en || item.name?.ar || "Savora Dish";

    const payload = {
      id: item.id,
      name: dishName,
      price: Number(item.price) || 0,
      image: item.image || "/images/classic-beef-burger.jpg",
      category: item.category || "",
      quantity: 1,
    };

    try {
      dispatch(addToCart(payload));
    } catch {
      try {
        const existingCart = JSON.parse(localStorage.getItem("savoraCart") || "[]");
        const found = existingCart.find((c) => c.id === payload.id);
        const updatedCart = found
          ? existingCart.map((c) =>
              c.id === payload.id ? { ...c, quantity: (c.quantity || 1) + 1 } : c
            )
          : [...existingCart, payload];
        localStorage.setItem("savoraCart", JSON.stringify(updatedCart));
      } catch {
      }
    }

    navigate("/cart");
  };

  const menuItems = [
    { id: "personal", label: "Personal Info", icon: User },
    { id: "orders", label: "My Orders", icon: Package },
    { id: "addresses", label: "Saved Addresses", icon: MapPin },
    { id: "payment", label: "Payment Methods", icon: CreditCard },
    { id: "favorites", label: "Favorites", icon: Heart },
  ];

  const GenderIcon =
    formData.gender === "Female"
      ? Venus
      : formData.gender === "Male"
      ? Mars
      : null;

  return (
    <div
      className="min-h-screen bg-[#F7F3E8] mt-10 py-10 px-[16px] sm:px-[24px] lg:px-[32px]"
      dir="ltr"
    >
      <div className="max-w-[1286px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-4 bg-white rounded-[32px] p-6 sm:p-8 shadow-sm border border-[#EFE3D5]">
          <div className="flex flex-col items-center text-center pb-6 border-b border-[#EFE3D5]">
            {formData.avatar ? (
              <img
                src={formData.avatar}
                alt={displayName}
                className="w-24 h-24 rounded-full object-cover border-4 border-[#FCE7DC]"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-[#E35922] text-white font-playfair font-bold text-3xl flex items-center justify-center border-4 border-[#FCE7DC] uppercase">
                {displayName.charAt(0)}
              </div>
            )}

            <h2 className="mt-4 font-playfair font-bold text-2xl text-[#1E1E1E]">
              {displayName}
            </h2>

            <p className="mt-1 font-dmsans text-xs sm:text-sm text-[#7A7169]">
              {formData.email}
            </p>
          </div>

          <nav className="mt-6 flex flex-col gap-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-dmsans text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#FCE7DC] text-[#E35922]"
                      : "text-[#525252] hover:bg-[#F7F3E8]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </span>
                  {item.id === "orders" && orders.length > 0 && (
                    <span className="text-xs font-bold bg-[#E35922] text-white px-2 py-0.5 rounded-full">
                      {orders.length}
                    </span>
                  )}
                  {item.id === "favorites" && favorites.length > 0 && (
                    <span className="text-xs font-bold bg-[#E35922] text-white px-2 py-0.5 rounded-full">
                      {favorites.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 pt-5 border-t border-[#EFE3D5] flex flex-col gap-2">
            <button
              type="button"
              onClick={() => navigate("/signin")}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-dmsans text-sm font-medium text-[#525252] hover:bg-[#F7F3E8] transition-colors cursor-pointer"
            >
              <RefreshCw size={17} />
              <span>Change Account</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-dmsans text-sm font-semibold text-[#C81E1E] hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut size={17} />
              <span>Log Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-8 bg-white rounded-[32px] p-6 sm:p-10 shadow-sm border border-[#EFE3D5]">
          {activeTab === "personal" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#EFE3D5]">
                <div>
                  <h1 className="font-playfair font-bold text-2xl sm:text-3xl text-[#1E1E1E]">
                    Personal Information
                  </h1>

                  <p className="mt-1 font-dmsans text-sm text-[#7A7169]">
                    Manage your account details and contact information.
                  </p>
                </div>

                {savedNotice && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 text-green-700 px-3.5 py-1.5 text-xs font-semibold">
                    <Check size={14} />
                    <span>Saved successfully</span>
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveChanges} className="mt-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-dmsans text-xs font-semibold text-[#1E1E1E] mb-2">
                      First Name
                    </label>

                    <div className="relative">
                      <User
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A9086]"
                      />

                      <input
                        type="text"
                        required
                        value={formData.firstName}
                        onChange={(e) =>
                          handleChange("firstName", e.target.value)
                        }
                        placeholder="First Name"
                        className="w-full h-12 rounded-xl border border-[#E5DDD3] pl-10 pr-4 text-sm text-[#1E1E1E] outline-none focus:border-[#E35922] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-dmsans text-xs font-semibold text-[#1E1E1E] mb-2">
                      Last Name
                    </label>

                    <div className="relative">
                      <User
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A9086]"
                      />

                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) =>
                          handleChange("lastName", e.target.value)
                        }
                        placeholder="Last Name"
                        className="w-full h-12 rounded-xl border border-[#E5DDD3] pl-10 pr-4 text-sm text-[#1E1E1E] outline-none focus:border-[#E35922] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-dmsans text-xs font-semibold text-[#1E1E1E] mb-2">
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A9086]"
                      />

                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          handleChange("email", e.target.value)
                        }
                        placeholder="Email Address"
                        className="w-full h-12 rounded-xl border border-[#E5DDD3] pl-10 pr-4 text-sm text-[#1E1E1E] outline-none focus:border-[#E35922] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-dmsans text-xs font-semibold text-[#1E1E1E] mb-2">
                      Phone Number
                    </label>

                    <div className="relative">
                      <Phone
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A9086]"
                      />

                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          handleChange("phone", e.target.value)
                        }
                        placeholder="+20 123 456 7890"
                        className="w-full h-12 rounded-xl border border-[#E5DDD3] pl-10 pr-4 text-sm text-[#1E1E1E] outline-none focus:border-[#E35922] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-dmsans text-xs font-semibold text-[#1E1E1E] mb-2">
                      Gender
                    </label>

                    <div className="relative">
                      {GenderIcon && (
                        <GenderIcon
                          size={17}
                          strokeWidth={1.8}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1E1E1E] pointer-events-none"
                        />
                      )}

                      <select
                        value={formData.gender}
                        onChange={(e) =>
                          handleChange("gender", e.target.value)
                        }
                        className={`w-full h-12 rounded-xl border border-[#E5DDD3] pr-4 text-sm text-[#1E1E1E] bg-white outline-none focus:border-[#E35922] transition-colors ${
                          GenderIcon ? "pl-10" : "pl-4"
                        }`}
                      >
                        <option value="">Select Gender</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-dmsans text-xs font-semibold text-[#1E1E1E] mb-2">
                      Date of Birth
                    </label>

                    <input
                      type="date"
                      lang="en-US"
                      dir="ltr"
                      value={formData.dob}
                      onChange={(e) =>
                        handleChange("dob", e.target.value)
                      }
                      className="w-full h-12 rounded-xl border border-[#E5DDD3] px-4 text-left text-sm text-[#1E1E1E] bg-white outline-none focus:border-[#E35922] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-dmsans text-xs font-semibold text-[#1E1E1E] mb-2">
                    Delivery Address
                  </label>

                  <div className="relative">
                    <MapPin
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A9086]"
                    />

                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) =>
                        handleChange("address", e.target.value)
                      }
                      placeholder="Enter your delivery address"
                      className="w-full h-12 rounded-xl border border-[#E5DDD3] pl-10 pr-4 text-sm text-[#1E1E1E] outline-none focus:border-[#E35922] transition-colors"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="h-11 px-6 rounded-xl bg-[#EFEFEF] hover:bg-[#E2E2E2] text-[#525252] font-dmsans text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="h-11 px-6 rounded-xl bg-[#E35922] hover:bg-[#cf4d1b] text-white font-dmsans text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Check size={16} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </>
          ) : activeTab === "orders" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#EFE3D5]">
                <div>
                  <h1 className="font-playfair font-bold text-2xl sm:text-3xl text-[#1E1E1E]">
                    My Orders
                  </h1>
                  <p className="mt-1 font-dmsans text-sm text-[#7A7169]">
                    Track your active deliveries and view order details.
                  </p>
                </div>

                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FCE7DC] hover:bg-[#fbd5c2] text-[#E35922] px-4 py-2 text-xs font-dmsans font-bold transition-colors"
                >
                  <ShoppingBag size={14} />
                  <span>Order Again</span>
                </Link>
              </div>

              {orders.length === 0 ? (
                <div className="py-16 text-center">
                  <Package size={40} className="mx-auto text-[#D5C9BC] mb-3" />
                  <h2 className="font-playfair font-bold text-xl text-[#1E1E1E]">
                    No orders yet
                  </h2>
                  <p className="mt-1.5 font-dmsans text-sm text-[#7A7169]">
                    Once you place an order, you can track its live arrival time here.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/menu")}
                    className="mt-5 h-11 px-6 rounded-full bg-[#E35922] hover:bg-[#cf4d1b] text-white font-dmsans text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                <div className="mt-7 space-y-5 text-left">
                  {orders.map((order, index) => (
                    <div
                      key={order.orderNumber || index}
                      className="rounded-2xl border border-[#EFE3D5] bg-[#FAF8F3] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFE3D5]">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-playfair font-bold text-lg text-[#1E1E1E]">
                              {order.orderNumber || `#SAV-${1000 + index}`}
                            </span>
                            <span className="rounded-full bg-[#FCE7DC] text-[#E35922] px-3 py-0.5 text-xs font-dmsans font-bold">
                              Preparing &amp; On the way
                            </span>
                          </div>

                          {order.deliveryInfo?.address && (
                            <p className="mt-1 font-dmsans text-xs text-[#7A7169] flex items-center gap-1">
                              <MapPin size={13} className="text-[#E35922] shrink-0" />
                              <span>{order.deliveryInfo.address}</span>
                            </p>
                          )}
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#EFE3D5] px-3.5 py-2">
                          <Clock size={16} className="text-[#E35922]" />
                          <div>
                            <p className="text-[11px] font-dmsans text-[#7A7169] leading-none">
                              Estimated Arrival
                            </p>
                            <p className="text-sm font-dmsans font-bold text-[#1E1E1E] mt-1 leading-none">
                              {order.estimatedDelivery || "30 - 40 mins"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {Array.isArray(order.items) && order.items.length > 0 && (
                        <div className="space-y-2">
                          {order.items.map((item, idx) => (
                            <div
                              key={item.id || idx}
                              className="flex items-center justify-between text-sm font-dmsans text-[#333333]"
                            >
                              <span>
                                <strong>{item.quantity}x</strong> {item.name}
                              </span>
                              <span className="font-semibold text-[#1E1E1E]">
                                ${item.lineTotal}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="pt-3 border-t border-[#EFE3D5] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-dmsans">
                        <span className="text-[#7A7169]">
                          Payment:{" "}
                          <strong className="text-[#1E1E1E]">
                            {order.paymentMethodLabel || "Credit / Debit Card"}
                          </strong>
                        </span>

                        <span className="text-sm font-bold text-[#E35922]">
                          Total Paid: ${order.totalPaid || "0.00"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : activeTab === "favorites" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#EFE3D5]">
                <div>
                  <h1 className="font-playfair font-bold text-2xl sm:text-3xl text-[#1E1E1E]">
                    Favorites
                  </h1>
                  <p className="mt-1 font-dmsans text-sm text-[#7A7169]">
                    Your saved dishes for quick ordering anytime.
                  </p>
                </div>

                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FCE7DC] hover:bg-[#fbd5c2] text-[#E35922] px-4 py-2 text-xs font-dmsans font-bold transition-colors"
                >
                  <Heart size={14} className="fill-[#E35922]" />
                  <span>Browse More</span>
                </Link>
              </div>

              {favorites.length === 0 ? (
                <div className="py-16 text-center">
                  <Heart size={40} className="mx-auto text-[#D5C9BC] mb-3" />
                  <h2 className="font-playfair font-bold text-xl text-[#1E1E1E]">
                    No favorites yet
                  </h2>
                  <p className="mt-1.5 font-dmsans text-sm text-[#7A7169]">
                    Tap the heart icon on any dish in the menu to save it here.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/menu")}
                    className="mt-5 h-11 px-6 rounded-full bg-[#E35922] hover:bg-[#cf4d1b] text-white font-dmsans text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {favorites.map((item) => {
                    const dishName =
                      typeof item.name === "string"
                        ? item.name
                        : item.name?.en || item.name?.ar || "Savora Dish";
                    const dishPrice = Number(item.price || 0).toFixed(2);

                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-[#EFE3D5] bg-[#FAF8F3] p-4 flex flex-col justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <Link
                            to={`/product/${item.id}`}
                            className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-white"
                          >
                            <img
                              src={item.image || "/images/classic-beef-burger.jpg"}
                              alt={dishName}
                              className="w-full h-full object-cover"
                            />
                          </Link>

                          <div className="min-w-0 flex-1 text-left">
                            <Link
                              to={`/product/${item.id}`}
                              className="font-playfair font-bold text-lg text-[#1E1E1E] hover:text-[#E35922] transition-colors block truncate"
                            >
                              {dishName}
                            </Link>

                            {item.category && (
                              <span className="inline-block text-xs font-dmsans text-[#7A7169] mt-0.5">
                                {item.category}
                              </span>
                            )}

                            <div className="flex items-center gap-3 mt-1.5">
                              <span className="font-dmsans font-bold text-sm text-[#E35922]">
                                ${dishPrice}
                              </span>
                              {item.rating && (
                                <span className="inline-flex items-center gap-1 text-xs font-dmsans text-[#525252]">
                                  <Star
                                    size={13}
                                    className="fill-yellow-400 text-yellow-400"
                                  />
                                  {item.rating}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EFE3D5]">
                          <button
                            type="button"
                            onClick={() => handleAddFavoriteToCart(item)}
                            className="flex-1 h-10 rounded-xl bg-[#E35922] hover:bg-[#cf4d1b] text-white font-dmsans text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ShoppingBag size={14} />
                            <span>Add to Cart</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveFavorite(item.id)}
                            aria-label={`Remove ${dishName} from favorites`}
                            className="h-10 px-3 rounded-xl bg-white hover:bg-red-50 text-[#525252] hover:text-[#C81E1E] border border-[#E5DDD3] font-dmsans text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="py-16 text-center">
              <h2 className="font-playfair font-bold text-2xl text-[#1E1E1E] capitalize">
                {menuItems.find((i) => i.id === activeTab)?.label}
              </h2>

              <p className="mt-2 font-dmsans text-sm text-[#7A7169]">
                No items available in this section yet.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}