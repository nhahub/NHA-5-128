import { createSlice } from "@reduxjs/toolkit";

export const DELIVERY_FEE = 3.5;

export const PROMO_CODES = {
  SAVORA20: { type: "percent", value: 0.2, label: "20% off your order" },
  FAMILY50: { type: "fixed", value: 5, label: "$5.00 off your order" },
  FREEDEL: { type: "free_delivery", value: 3.5, label: "Free delivery ($3.50)" },
};

const initialState = {
  items: [],
  promoCode: null,
  promoError: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const payload = action.payload || {};
      const price = Number(payload.price) || 0;
      const quantityToAdd = Math.max(1, Number(payload.quantity) || 1);

      const existingItem = state.items.find((item) => item.id === payload.id);

      if (existingItem) {
        existingItem.quantity = Number(existingItem.quantity || 0) + quantityToAdd;
        existingItem.price = price;
      } else {
        state.items.push({
          id: payload.id,
          name: payload.name || "Savora Dish",
          price,
          image: payload.image || "/images/classic-beef-burger.jpg",
          category: payload.category || "",
          quantity: quantityToAdd,
        });
      }
    },

    incrementQuantity: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload);
      if (item) {
        item.quantity = Number(item.quantity || 1) + 1;
      }
    },

    decrementQuantity: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload);
      if (item) {
        if (Number(item.quantity || 1) > 1) {
          item.quantity = Number(item.quantity) - 1;
        } else {
          state.items = state.items.filter((i) => i.id !== action.payload);
        }
      }
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },

    applyPromoCode: (state, action) => {
      const code = String(action.payload || "").trim().toUpperCase();
      if (!code) {
        state.promoCode = null;
        state.promoError = "Please enter a promo code.";
        return;
      }
      if (PROMO_CODES[code]) {
        state.promoCode = code;
        state.promoError = null;
      } else {
        state.promoCode = null;
        state.promoError = "Invalid code. Try SAVORA20, FAMILY50, or FREEDEL.";
      }
    },

    removePromoCode: (state) => {
      state.promoCode = null;
      state.promoError = null;
    },

    clearPromoCode: (state) => {
      state.promoCode = null;
      state.promoError = null;
    },

    clearCart: (state) => {
      state.items = [];
      state.promoCode = null;
      state.promoError = null;
    },
  },
});

export const {
  addToCart,
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  applyPromoCode,
  removePromoCode,
  clearPromoCode,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;