import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Trash2,
  Flame,
  Rocket,
  ShoppingBag,
  Check,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  applyPromoCode,
  removePromoCode,
  clearCart,
} from "../../redux/cartSlice";
import {
  selectCartItems,
  selectCartSummary,
  selectPromoState,
} from "../../redux/cartSelectors";
import "./CartPage.css";

const DISH_TAGLINES = {
  "classic-beef-burger": "melted cheese & fresh veggies",
  "smoky-pepperoni": "crispy crust & Extra mozzarella",
  "butter-croissant": "Golden, fresh and flaky layers",
};

const USER_STORAGE_KEYS = [
  "savoraUser",
  "savora_user",
  "user",
  "currentUser",
  "authUser",
];

const ORDERS_CHANGE_EVENT = "savoraOrdersChange";
const AUTH_CHANGE_EVENT = "savora-auth-change";

const deriveNameFromEmail = (email = "") => {
  const localPart = String(email).split("@")[0] || "User";
  const cleaned = localPart.replace(/[._-]+/g, " ").trim();
  if (!cleaned) return "User";
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
};

const readActiveUserObject = () => {
  if (typeof window === "undefined") return null;

  for (const key of USER_STORAGE_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw || raw === "null" || raw === "undefined") continue;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const userObj =
          parsed.user && typeof parsed.user === "object" ? parsed.user : parsed;
        if (
          userObj.email ||
          userObj.id ||
          userObj._id ||
          userObj.uid ||
          userObj.name ||
          userObj.fullName
        ) {
          return userObj;
        }
      }
    } catch {
      // ignore parse errors
    }
  }

  return null;
};

const getUserOrderKey = (user) => {
  if (!user) return "guest";
  const rawId =
    user.email || user.id || user._id || user.uid || user.phone || user.fullName || "guest";
  return encodeURIComponent(String(rawId).trim().toLowerCase());
};

const hasStoredUserSession = () => {
  if (typeof window === "undefined") return false;

  try {
    for (const key of USER_STORAGE_KEYS) {
      const raw = window.localStorage.getItem(key);
      if (!raw || raw === "null" || raw === "undefined") continue;

      if (raw === "true") return true;

      try {
        const parsed = JSON.parse(raw);
        if (!parsed) continue;
        if (typeof parsed === "string" && parsed.trim()) return true;
        if (typeof parsed === "object") {
          const userObj =
            parsed.user && typeof parsed.user === "object" ? parsed.user : parsed;
          const hasIdentity = Boolean(
            userObj.id ||
              userObj._id ||
              userObj.email ||
              userObj.name ||
              userObj.fullName ||
              userObj.username ||
              userObj.token ||
              parsed.token ||
              parsed.isAuthenticated === true ||
              parsed.isLoggedIn === true
          );
          if (hasIdentity) return true;
        }
      } catch {
        if (raw.trim().length > 0) return true;
      }
    }
  } catch {
    return false;
  }

  return false;
};

const persistUserSession = ({ email, name, deliveryName }) => {
  if (typeof window === "undefined") return null;

  const trimmedEmail = String(email || "").trim();
  let existingUser = {};

  try {
    const rawExisting =
      window.localStorage.getItem("savoraUser") ||
      window.localStorage.getItem("user");
    if (rawExisting) {
      const parsedExisting = JSON.parse(rawExisting);
      if (parsedExisting && typeof parsedExisting === "object") {
        existingUser =
          parsedExisting.user && typeof parsedExisting.user === "object"
            ? parsedExisting.user
            : parsedExisting;
      }
    }
  } catch {
    existingUser = {};
  }

  const resolvedName =
    String(
      name || deliveryName || existingUser.name || existingUser.fullName || ""
    ).trim() || deriveNameFromEmail(trimmedEmail);

  const userSession = {
    ...existingUser,
    id: existingUser.id || existingUser._id || `user-${Date.now()}`,
    name: resolvedName,
    fullName: resolvedName,
    email: trimmedEmail || existingUser.email || "",
    isAuthenticated: true,
    isLoggedIn: true,
    loggedInAt: new Date().toISOString(),
  };

  try {
    const serialized = JSON.stringify(userSession);
    window.localStorage.setItem("savoraUser", serialized);

    for (const key of USER_STORAGE_KEYS) {
      if (key === "savoraUser") continue;
      const currentRaw = window.localStorage.getItem(key);
      if (currentRaw !== null) {
        try {
          const currentParsed = JSON.parse(currentRaw);
          if (
            currentParsed &&
            typeof currentParsed === "object" &&
            !Array.isArray(currentParsed)
          ) {
            window.localStorage.setItem(
              key,
              JSON.stringify({
                ...currentParsed,
                ...userSession,
              })
            );
          } else {
            window.localStorage.setItem(key, serialized);
          }
        } catch {
          window.localStorage.setItem(key, serialized);
        }
      }
    }

    window.localStorage.setItem("savoraIsAuthenticated", "true");
    window.dispatchEvent(
      new CustomEvent(AUTH_CHANGE_EVENT, { detail: userSession })
    );
    window.dispatchEvent(new Event("savoraAuthChange"));
    window.dispatchEvent(new Event("storage"));
  } catch {
    // Ignore storage quota or restricted mode errors
  }

  return userSession;
};

const persistOrderSnapshot = (snapshot, explicitUser = null) => {
  if (typeof window === "undefined" || !snapshot) return;

  try {
    const activeUser = explicitUser || readActiveUserObject();
    const userKey = getUserOrderKey(activeUser);
    const perUserStorageKey = `savoraOrders_${userKey}`;
    const createdTimestamp =
      typeof snapshot.createdAt === "number"
        ? snapshot.createdAt
        : Date.parse(snapshot.createdAt) || Date.now();

    const normalizedSnapshot = {
      ...snapshot,
      createdAt: createdTimestamp,
      userEmail: activeUser?.email || snapshot.userEmail || "",
      userId: activeUser?.id || activeUser?._id || activeUser?.uid || snapshot.userId || "",
    };

    const rawOrders = window.localStorage.getItem(perUserStorageKey);
    const parsedOrders = rawOrders ? JSON.parse(rawOrders) : [];
    const currentOrders = Array.isArray(parsedOrders) ? parsedOrders : [];
    const nextOrders = [normalizedSnapshot, ...currentOrders];

    window.localStorage.setItem(perUserStorageKey, JSON.stringify(nextOrders));

    const rawUser = window.localStorage.getItem("savoraUser");
    if (rawUser) {
      const parsedUser = JSON.parse(rawUser);
      if (parsedUser && typeof parsedUser === "object") {
        window.localStorage.setItem(
          "savoraUser",
          JSON.stringify({ ...parsedUser, orders: nextOrders })
        );
      }
    }

    window.dispatchEvent(
      new CustomEvent(ORDERS_CHANGE_EVENT, { detail: nextOrders })
    );
    window.dispatchEvent(new Event(ORDERS_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or restricted mode errors
  }
};

export default function CartPage({
  onBackToMenu,
  onNavigate,
  onOpenSignUp,
  onProceedToCheckout,
  onAuthSuccess,
  isAuthenticated = false,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const { itemCount, subtotal, deliveryFee, discount, total, promoCode } =
    useSelector(selectCartSummary);
  const { promoError } = useSelector(selectPromoState);

  const [promoInput, setPromoInput] = useState(promoCode || "");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [deliveryForm, setDeliveryForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    notes: "",
  });
  const [deliveryErrors, setDeliveryErrors] = useState({});

  const [showSignInModal, setShowSignInModal] = useState(false);
  const [showConfirmedModal, setShowConfirmedModal] = useState(false);
  const [signInData, setSignInData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const effectiveDeliveryFee = items.length === 0 ? 0 : Number(deliveryFee || 0);

  const isUserSignedIn = () => Boolean(isAuthenticated) || hasStoredUserSession();

  const validateDeliveryForm = () => {
    const errors = {};
    if (!deliveryForm.fullName.trim()) {
      errors.fullName = "Full name is required.";
    }
    if (!deliveryForm.phone.trim()) {
      errors.phone = "Phone number is required.";
    }
    if (!deliveryForm.address.trim()) {
      errors.address = "Delivery address is required.";
    }

    setDeliveryErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const updateDeliveryField = (field, value) => {
    setDeliveryForm((prev) => ({ ...prev, [field]: value }));
    if (deliveryErrors[field]) {
      setDeliveryErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const goToMenu = () => {
    if (typeof onBackToMenu === "function") {
      onBackToMenu();
    } else if (typeof onNavigate === "function") {
      onNavigate("menu");
    } else {
      navigate("/menu");
    }
  };

  const finalizeOrder = (explicitUser = null) => {
    const orderNumber = `#SAV-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTs = Date.now();
    const snapshot = {
      orderNumber,
      status: "Preparing & On the way",
      estimatedDelivery: "30 - 40 mins",
      createdAt: nowTs,
      deliveryInfo: {
        fullName: deliveryForm.fullName.trim(),
        phone: deliveryForm.phone.trim(),
        address: deliveryForm.address.trim(),
        notes: deliveryForm.notes.trim(),
      },
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: Number(item.quantity || 1),
        lineTotal: (Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2),
      })),
      deliveryFee: effectiveDeliveryFee.toFixed(2),
      totalPaid: Number(total || 0).toFixed(2),
      paymentMethodLabel:
        paymentMethod === "card" ? "Credit / Debit Card" : "Cash on Delivery",
    };

    persistOrderSnapshot(snapshot, explicitUser);
    onProceedToCheckout?.(snapshot);
    setConfirmedOrder(snapshot);
    setShowSignInModal(false);
    setShowConfirmedModal(true);
    dispatch(clearCart());
    setPromoInput("");
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    dispatch(applyPromoCode(promoInput));
  };

  const handleCheckoutClick = () => {
    if (items.length === 0) return;

    if (!validateDeliveryForm()) {
      return;
    }

    if (isUserSignedIn()) {
      setShowSignInModal(false);
      finalizeOrder();
    } else {
      setShowSignInModal(true);
    }
  };

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = signInData.email.trim();
    const trimmedPassword = signInData.password.trim();
    if (!trimmedEmail || !trimmedPassword) return;

    if (!validateDeliveryForm()) {
      setShowSignInModal(false);
      return;
    }

    const sessionUser = persistUserSession({
      email: trimmedEmail,
      deliveryName: deliveryForm.fullName,
    });

    onAuthSuccess?.(sessionUser);
    finalizeOrder(sessionUser);
  };

  const handleSignUpClick = (e) => {
    e.preventDefault();
    setShowSignInModal(false);
    if (typeof onOpenSignUp === "function") {
      onOpenSignUp();
    } else if (typeof onNavigate === "function") {
      onNavigate("signup");
    } else {
      navigate("/signup");
    }
  };

  const handleTrackOrder = () => {
    setShowConfirmedModal(false);
    navigate("/profile?tab=orders", { state: { activeTab: "orders" } });
  };

  const handleBackToHome = () => {
    setShowConfirmedModal(false);
    if (typeof onNavigate === "function") {
      onNavigate("home");
    } else {
      navigate("/");
    }
  };

  return (
    <div
      className="savora-page min-h-screen bg-[#FAF3EB] px-[16px] py-[10px] sm:px-[24px] lg:px-[32px]"
      dir="ltr"
    >
      <main className="savora-main mx-auto w-full max-w-[1286px]">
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

        <div className="savora-cart-grid">
          <div className="savora-left-col">
            <section className="savora-white-card savora-order-card">
              <h1 className="savora-serif-title savora-card-heading">
                Your Order
              </h1>

              {items.length === 0 ? (
                <div className="savora-empty-box">
                  <p className="savora-empty-text">
                    Pick dishes from the menu to start your order at Savora.
                  </p>
                  <button
                    type="button"
                    className="savora-primary-btn"
                    onClick={goToMenu}
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                <div className="savora-order-list">
                  {items.map((item) => {
                    const unitPrice = Number(item.price || 0);
                    const lineTotal = (unitPrice * Number(item.quantity || 1)).toFixed(2);
                    const tagline =
                      item.subtitle ||
                      item.description ||
                      DISH_TAGLINES[item.id] ||
                      "Freshly prepared signature dish";

                    return (
                      <article key={item.id} className="savora-order-row">
                        <img
                          src={item.image || "/images/classic-beef-burger.jpg"}
                          alt={item.name}
                          className="savora-item-thumb"
                        />

                        <div className="savora-item-meta">
                          <h2 className="savora-item-name">{item.name}</h2>
                          <span className="savora-item-pill">{tagline}</span>
                        </div>

                        <div className="savora-qty-stepper">
                          <button
                            type="button"
                            className="savora-qty-btn"
                            onClick={() => dispatch(decrementQuantity(item.id))}
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            -
                          </button>
                          <span className="savora-qty-val">{item.quantity}</span>
                          <button
                            type="button"
                            className="savora-qty-btn"
                            onClick={() => dispatch(incrementQuantity(item.id))}
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            +
                          </button>
                        </div>

                        <div className="savora-item-price">${lineTotal}</div>

                        <button
                          type="button"
                          className="savora-delete-btn"
                          onClick={() => dispatch(removeFromCart(item.id))}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={17} strokeWidth={1.8} />
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="savora-white-card savora-delivery-card">
              <h2 className="savora-serif-title savora-card-heading">
                Delivery Information
              </h2>

              <div className="savora-form-grid">
                <div className="savora-form-row-two">
                  <div>
                    <input
                      type="text"
                      className="savora-input"
                      placeholder="Full Name *"
                      value={deliveryForm.fullName}
                      onChange={(e) => updateDeliveryField("fullName", e.target.value)}
                      required
                      aria-invalid={Boolean(deliveryErrors.fullName)}
                    />
                    {deliveryErrors.fullName && (
                      <p className="savora-promo-error">{deliveryErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <input
                      type="tel"
                      className="savora-input"
                      placeholder="Phone Number *"
                      value={deliveryForm.phone}
                      onChange={(e) => updateDeliveryField("phone", e.target.value)}
                      required
                      aria-invalid={Boolean(deliveryErrors.phone)}
                    />
                    {deliveryErrors.phone && (
                      <p className="savora-promo-error">{deliveryErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    className="savora-input"
                    placeholder="Delivery Address *"
                    value={deliveryForm.address}
                    onChange={(e) => updateDeliveryField("address", e.target.value)}
                    required
                    aria-invalid={Boolean(deliveryErrors.address)}
                  />
                  {deliveryErrors.address && (
                    <p className="savora-promo-error">{deliveryErrors.address}</p>
                  )}
                </div>

                <textarea
                  rows={2}
                  className="savora-input savora-input-optional"
                  placeholder="Delivery Notes (Optional)"
                  value={deliveryForm.notes}
                  onChange={(e) => updateDeliveryField("notes", e.target.value)}
                />
              </div>
            </section>
          </div>

          <aside className="savora-right-col">
            <section className="savora-sand-card savora-summary-card">
              <h2 className="savora-serif-title savora-summary-heading">
                Order Summary
              </h2>

              <div className="savora-summary-rows">
                <div className="savora-summary-line">
                  <span>
                    Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                  </span>
                  <strong>${Number(subtotal || 0).toFixed(2)}</strong>
                </div>

                <div className="savora-summary-line">
                  <span>Delivery Fee</span>
                  <strong>${effectiveDeliveryFee.toFixed(2)}</strong>
                </div>

                {discount > 0 && (
                  <div className="savora-summary-line savora-discount-line">
                    <span>Discount ({promoCode})</span>
                    <strong>-${Number(discount).toFixed(2)}</strong>
                  </div>
                )}
              </div>

              <form className="savora-promo-box" onSubmit={handleApplyPromo}>
                <input
                  type="text"
                  className="savora-promo-input"
                  placeholder="Promo Code"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  aria-label="Promo Code"
                />
                {promoCode ? (
                  <button
                    type="button"
                    className="savora-promo-btn"
                    onClick={() => {
                      setPromoInput("");
                      dispatch(removePromoCode());
                    }}
                  >
                    Remove
                  </button>
                ) : (
                  <button type="submit" className="savora-promo-btn">
                    Apply
                  </button>
                )}
              </form>

              {promoError && <p className="savora-promo-error">{promoError}</p>}
              {promoCode && !promoError && (
                <p className="savora-promo-success">Applied code: {promoCode}</p>
              )}

              <div className="savora-total-row">
                <span>Total</span>
                <strong>${Number(total || 0).toFixed(2)}</strong>
              </div>

              <button
                type="button"
                className="savora-checkout-btn"
                disabled={items.length === 0}
                onClick={handleCheckoutClick}
              >
                Proceed to Checkout
              </button>
            </section>

            <section className="savora-sand-card savora-payment-card">
              <h2 className="savora-serif-title savora-side-heading">
                Payment Method
              </h2>

              <div className="savora-radio-group">
                <label className="savora-radio-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "card"}
                    onChange={() => setPaymentMethod("card")}
                  />
                  <span className="savora-radio-label">Credit / Debit Card</span>
                  <span className="savora-card-marks" aria-hidden="true">
                    <span className="savora-visa-pill">VISA</span>
                    <span className="savora-mc-dots">
                      <i className="mc-red" />
                      <i className="mc-amber" />
                    </span>
                  </span>
                </label>

                <label className="savora-radio-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cash"}
                    onChange={() => setPaymentMethod("cash")}
                  />
                  <span className="savora-radio-label">Cash on Delivery</span>
                  <span className="savora-cash-pill" aria-hidden="true">
                    💵
                  </span>
                </label>
              </div>
            </section>

            <section className="savora-sand-card savora-why-card">
              <h2 className="savora-serif-title savora-side-heading">
                Why Savora?
              </h2>

              <ul className="savora-why-list">
                <li>
                  <Flame size={16} className="savora-why-icon is-fire" />
                  <span>Freshly Prepared</span>
                </li>
                <li>
                  <Rocket size={16} className="savora-why-icon is-rocket" />
                  <span>Fast &amp; Reliable Delivery</span>
                </li>
                <li>
                  <ShoppingBag size={16} className="savora-why-icon is-cart" />
                  <span>Flexible Cart</span>
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </main>

      {showSignInModal && !isUserSignedIn() && (
        <div
          className="savora-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="savora-signin-modal-title"
        >
          <div className="savora-modal-card savora-signin-modal">
            <button
              type="button"
              className="savora-modal-close"
              onClick={() => setShowSignInModal(false)}
              aria-label="Close modal"
            >
              <X size={16} />
            </button>

            <h2
              id="savora-signin-modal-title"
              className="savora-serif-title savora-signin-title"
            >
              Sign In to Complete Your Order
            </h2>
            <p className="savora-signin-sub">
              Your cart items and delivery details are saved.
            </p>

            <form className="savora-signin-form" onSubmit={handleSignInSubmit}>
              <div className="savora-field-group">
                <label className="savora-field-label" htmlFor="savora-login-email">
                  Email Address
                </label>
                <input
                  id="savora-login-email"
                  type="email"
                  className="savora-modal-input"
                  placeholder="Enter Your Email"
                  value={signInData.email}
                  onChange={(e) =>
                    setSignInData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="savora-field-group">
                <div className="savora-field-top">
                  <label
                    className="savora-field-label"
                    htmlFor="savora-login-password"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    className="savora-forgot-link"
                    onClick={() => {}}
                  >
                    Forgot Password?
                  </button>
                </div>

                <div className="savora-password-wrap">
                  <input
                    id="savora-login-password"
                    type={showPassword ? "text" : "password"}
                    className="savora-modal-input has-icon"
                    placeholder="Enter Your Password"
                    value={signInData.password}
                    onChange={(e) =>
                      setSignInData((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    required
                  />
                  <button
                    type="button"
                    className="savora-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="savora-modal-submit-btn">
                Sign In &amp; Place Order
              </button>
            </form>

            <p className="savora-modal-footer-note">
              Don&apos;t have an account?{" "}
              <a
                href="/signup"
                className="savora-signup-link"
                onClick={handleSignUpClick}
              >
                Sign Up
              </a>
            </p>
          </div>
        </div>
      )}

      {showConfirmedModal && confirmedOrder && (
        <div
          className="savora-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="savora-confirmed-modal-title"
        >
          <div className="savora-modal-card savora-confirmed-modal">
            <div className="savora-confirmed-badge" aria-hidden="true">
              <Check size={24} strokeWidth={2.8} />
            </div>

            <h2
              id="savora-confirmed-modal-title"
              className="savora-serif-title savora-confirmed-title"
            >
              Order Confirmed! <span role="img" aria-label="celebration">🎉</span>
            </h2>
            <p className="savora-confirmed-sub">
              Thank you for ordering from Savora. Your delicious meal is being prepared.
            </p>

            <div className="savora-confirmed-meta">
              <div className="savora-confirmed-row">
                <span>Order Number</span>
                <strong>{confirmedOrder.orderNumber}</strong>
              </div>
              <div className="savora-confirmed-row">
                <span>Estimated Delivery</span>
                <strong>{confirmedOrder.estimatedDelivery}</strong>
              </div>
            </div>

            <div className="savora-confirmed-section">
              <div className="savora-confirmed-section-title">Order Details</div>
              {confirmedOrder.items.map((item) => (
                <div key={item.id} className="savora-confirmed-row">
                  <span>
                    {item.quantity}x {item.name}
                  </span>
                  <span>${item.lineTotal}</span>
                </div>
              ))}
              <div className="savora-confirmed-row">
                <span>Delivery Fee</span>
                <span>${confirmedOrder.deliveryFee}</span>
              </div>
            </div>

            <div className="savora-confirmed-total-row">
              <strong>Total Paid</strong>
              <strong>${confirmedOrder.totalPaid}</strong>
            </div>

            <div className="savora-confirmed-payment-row">
              <span>Payment Method</span>
              <strong>{confirmedOrder.paymentMethodLabel}</strong>
            </div>

            <div className="savora-confirmed-actions">
              <button
                type="button"
                className="savora-track-btn"
                onClick={handleTrackOrder}
              >
                Track Your Order
              </button>
              <button
                type="button"
                className="savora-home-btn"
                onClick={handleBackToHome}
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}