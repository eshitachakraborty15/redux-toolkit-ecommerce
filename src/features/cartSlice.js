import { createSlice, createSelector } from "@reduxjs/toolkit";

const loadCart = () => {
  try { return JSON.parse(localStorage.getItem("redux-cart")) || []; }
  catch { return []; }
};

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: loadCart() },
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;
      const existing = state.items.find(item => item.id === product.id);
      if (existing) existing.quantity += 1;
      else state.items.push({ ...product, quantity: 1 });
    },
    increaseQuantity: (state, action) => {
      const item = state.items.find(item => item.id === action.payload);
      if (item) item.quantity += 1;
    },
    decreaseQuantity: (state, action) => {
      const item = state.items.find(item => item.id === action.payload);
      if (item) {
        item.quantity -= 1;
        if (item.quantity <= 0) state.items = state.items.filter(i => i.id !== action.payload);
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    clearCart: state => { state.items = []; }
  }
});

export const { addToCart, increaseQuantity, decreaseQuantity, removeFromCart, clearCart } = cartSlice.actions;

export const selectCartItems = state => state.cart.items;
export const selectCartCount = createSelector([selectCartItems], items =>
  items.reduce((total, item) => total + item.quantity, 0)
);
export const selectSubtotal = createSelector([selectCartItems], items =>
  items.reduce((total, item) => total + item.price * item.quantity, 0)
);
export default cartSlice.reducer;
