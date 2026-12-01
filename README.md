# Assignment 12 - E-Commerce Application using Redux Toolkit

## Requirements
- Node.js (LTS recommended)
- Internet connection to fetch products from Fake Store API

## Run the project
1. Extract the ZIP file.
2. Open the extracted folder in VS Code.
3. Open the terminal in that folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL printed by Vite (usually http://localhost:5173).

## Demo login
Click Login and enter any name. This is simulated authentication; there is no real account or password.

## Implemented features
- Fake Store API product fetching with createAsyncThunk
- Redux Toolkit configureStore and multiple createSlice reducers
- createEntityAdapter for normalized product data
- extraReducers for pending, fulfilled and rejected API states
- Search, category filter and sorting
- Add/remove cart items and change quantities
- Memoized selectors for cart count, subtotal and filtered products
- 10% discount when subtotal reaches ₹2,000 and 5% tax
- Simulated login/logout and protected checkout/order history
- Checkout, order confirmation and order history
- Custom Redux action logger middleware
- Cart persistence using localStorage
- Loading, API error and empty search states

## Notes
Fake Store API prices are returned in USD. The UI multiplies them by 85 as a simple INR display conversion for this classroom demonstration; this is a fixed illustrative conversion, not a live exchange rate. The checkout does not process real payments.
