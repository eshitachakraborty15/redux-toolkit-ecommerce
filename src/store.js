import { configureStore } from "@reduxjs/toolkit";
import productsReducer from "./features/productsSlice";
import cartReducer from "./features/cartSlice";
import authReducer from "./features/authSlice";
import ordersReducer from "./features/ordersSlice";

// Custom middleware: logs each action and the state after it is processed.
const loggerMiddleware = storeAPI => next => action => {
  console.log("Action:", action.type);
  const result = next(action);
  console.log("Updated state:", storeAPI.getState());
  return result;
};

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    auth: authReducer,
    orders: ordersReducer
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(loggerMiddleware)
});
