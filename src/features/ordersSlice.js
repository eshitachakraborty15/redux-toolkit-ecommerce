import { createSlice, nanoid } from "@reduxjs/toolkit";

const ordersSlice = createSlice({
  name: "orders",
  initialState: { history: [] },
  reducers: {
    placeOrder: {
      reducer: (state, action) => { state.history.unshift(action.payload); },
      prepare: ({ items, total, customer }) => ({
        payload: { id: nanoid(8), items, total, customer, date: new Date().toLocaleString() }
      })
    }
  }
});
export const { placeOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
