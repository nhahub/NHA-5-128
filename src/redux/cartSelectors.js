import { DELIVERY_FEE, PROMO_CODES } from "./cartSlice";

export const selectCartItems = (state) => state.cart?.items || [];

export const selectCartCount = (state) =>
  (state.cart?.items || []).reduce(
    (totalQty, item) => totalQty + (Number(item.quantity) || 0),
    0
  );

export const selectCartItemsCount = selectCartCount;

export const selectPromoState = (state) => ({
  promoCode: state.cart?.promoCode || null,
  promoError: state.cart?.promoError || null,
});

export const selectCartSummary = (state) => {
  const items = state.cart?.items || [];
  const promoCode = state.cart?.promoCode || null;

  const itemCount = items.reduce(
    (totalQty, item) => totalQty + (Number(item.quantity) || 0),
    0
  );

  const rawSubtotal = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
  const subtotal = Number(rawSubtotal.toFixed(2));

  const promo = promoCode && PROMO_CODES ? PROMO_CODES[promoCode] : null;
  let discount = 0;
  let deliveryFee = items.length > 0 ? Number(DELIVERY_FEE || 0) : 0;

  if (promo && items.length > 0) {
    if (promo.type === "percent") {
      discount = Number((subtotal * promo.value).toFixed(2));
    } else if (promo.type === "fixed") {
      discount = Number(Math.min(promo.value, subtotal).toFixed(2));
    } else if (promo.type === "free_delivery" || promo.type === "delivery") {
      deliveryFee = 0;
    }
  }

  const total = Math.max(0, Number((subtotal - discount + deliveryFee).toFixed(2)));

  return {
    itemCount,
    subtotal,
    discount,
    deliveryFee,
    total,
    promoCode,
    promoLabel: promo?.label || "",
  };
};

export const selectCartSubtotal = (state) => selectCartSummary(state).subtotal;