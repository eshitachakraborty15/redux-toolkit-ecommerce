import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts, setSearch, setCategory, setSort, selectVisibleProducts, productSelectors } from "./features/productsSlice";
import { addToCart, increaseQuantity, decreaseQuantity, removeFromCart, clearCart, selectCartItems, selectCartCount, selectSubtotal } from "./features/cartSlice";
import { login, logout } from "./features/authSlice";
import { placeOrder } from "./features/ordersSlice";

const money = value => `₹${value.toFixed(2)}`;

export default function App() {
  const dispatch = useDispatch();
  const { status, error, search, category, sort } = useSelector(state => state.products);
  const products = useSelector(selectVisibleProducts);
  const cart = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const subtotal = useSelector(selectSubtotal);
  const user = useSelector(state => state.auth.user);
  const orders = useSelector(state => state.orders.history);
  const [page, setPage] = useState("shop");
  const [loginName, setLoginName] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => { if (status === "idle") dispatch(fetchProducts()); }, [dispatch, status]);
  useEffect(() => { localStorage.setItem("redux-cart", JSON.stringify(cart)); }, [cart]);

  const categories = useMemo(() =>
    ["All", ...new Set(products.map(product => product.category))], [products]);

  const discount = subtotal * 85 >= 2000 ? subtotal * 0.10 : 0;
  const tax = (subtotal - discount) * 0.05;
  const total = subtotal - discount + tax;

  const goToCheckout = () => {
    if (!user) { setShowLogin(true); setNotice("Please log in before checkout."); return; }
    if (!cart.length) { setNotice("Your cart is empty."); return; }
    setPage("checkout"); setNotice("");
  };

  const completeOrder = () => {
    dispatch(placeOrder({ items: cart, total, customer: user.name }));
    dispatch(clearCart());
    setPage("orders");
    setNotice("Your order has been placed successfully!");
  };

  const submitLogin = event => {
    event.preventDefault();
    if (loginName.trim()) {
      dispatch(login(loginName.trim()));
      setShowLogin(false);
      setNotice(`Welcome, ${loginName.trim()}!`);
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand" onClick={() => setPage("shop")}>Redux<span>Mart</span></div>
        <nav>
          <button className={page === "shop" ? "active" : ""} onClick={() => setPage("shop")}>Shop</button>
          <button className={page === "cart" ? "active" : ""} onClick={() => setPage("cart")}>Cart ({count})</button>
          <button className={page === "orders" ? "active" : ""} onClick={() => user ? setPage("orders") : setShowLogin(true)}>Orders</button>
        </nav>
        <div className="account">
          {user ? <><span>Hi, {user.name}</span><button className="outline" onClick={() => { dispatch(logout()); setPage("shop"); }}>Logout</button></> :
            <button className="outline" onClick={() => setShowLogin(true)}>Login</button>}
        </div>
      </header>

      <main>
        {notice && <div className="notice">{notice}<button onClick={() => setNotice("")}>×</button></div>}

        {page === "shop" && <>
          <section className="hero">
            <div><p className="eyebrow">EVERYDAY FINDS, BETTER PRICES</p><h1>Find something<br/>you’ll love.</h1><p>Browse our collection and add your favourites to the cart.</p></div>
            <div className="hero-icon">🛍️</div>
          </section>
          <section className="toolbar">
            <input aria-label="Search products" placeholder="Search products..." value={search} onChange={e => dispatch(setSearch(e.target.value))}/>
            <select value={category} onChange={e => dispatch(setCategory(e.target.value))}>
              <option value="All">All categories</option>
              {[...new Set(Object.keys({}))].map(x => <option key={x}>{x}</option>)}
              {categories.filter(x => x !== "All").map(x => <option key={x} value={x}>{x}</option>)}
            </select>
            <select value={sort} onChange={e => dispatch(setSort(e.target.value))}>
              <option value="default">Sort: Default</option><option value="low">Price: Low to high</option><option value="high">Price: High to low</option><option value="rating">Top rated</option>
            </select>
          </section>
          {status === "loading" && <p className="center">Loading products…</p>}
          {status === "failed" && <div className="error">Unable to fetch products: {error}<button onClick={() => dispatch(fetchProducts())}>Try again</button></div>}
          {status === "succeeded" && products.length === 0 && <p className="center">No products found. Try another search or category.</p>}
          <section className="products">
            {products.map(product => <article className="product" key={product.id}>
              <div className="product-image"><img src={product.image} alt={product.title}/></div>
              <p className="category">{product.category}</p><h3>{product.title}</h3>
              <div className="product-bottom"><strong>{money(product.price * 85)}</strong><span>★ {product.rating.rate}</span></div>
              <button className="primary full" onClick={() => { dispatch(addToCart(product)); setNotice("Product added to cart."); }}>Add to cart</button>
            </article>)}
          </section>
        </>}

        {page === "cart" && <section className="panel">
          <h1>Your shopping cart</h1>
          {!cart.length ? <p>Your cart is empty. <button className="text-button" onClick={() => setPage("shop")}>Continue shopping</button></p> :
            <div className="cart-layout">
              <div>{cart.map(item => <div className="cart-row" key={item.id}>
                <img src={item.image} alt={item.title}/><div className="cart-info"><h3>{item.title}</h3><p>{money(item.price * 85)} each</p>
                  <div className="quantity"><button onClick={() => dispatch(decreaseQuantity(item.id))}>−</button><b>{item.quantity}</b><button onClick={() => dispatch(increaseQuantity(item.id))}>+</button><button className="remove" onClick={() => dispatch(removeFromCart(item.id))}>Remove</button></div>
                </div><strong>{money(item.price * 85 * item.quantity)}</strong>
              </div>)}</div>
              <OrderSummary subtotal={subtotal * 85} discount={discount * 85} tax={tax * 85} total={total * 85} onCheckout={goToCheckout}/>
            </div>}
        </section>}

        {page === "checkout" && <section className="panel narrow">
          <h1>Checkout</h1><p>Signed in as <b>{user?.name}</b></p>
          <div className="summary-box"><OrderTotals subtotal={subtotal * 85} discount={discount * 85} tax={tax * 85} total={total * 85}/></div>
          <p className="muted">This is a demonstration checkout. No real payment will be collected.</p>
          <button className="primary full" onClick={completeOrder}>Place order</button>
          <button className="text-button" onClick={() => setPage("cart")}>Back to cart</button>
        </section>}

        {page === "orders" && <section className="panel">
          <h1>Order history</h1>
          {!user ? <p>Please log in to view your orders.</p> : !orders.length ? <p>You have not placed any orders yet.</p> :
            orders.map(order => <div className="order" key={order.id}><div><b>Order #{order.id}</b><p>{order.date} · {order.items.length} product(s)</p></div><strong>{money(order.total * 85)}</strong><details><summary>View items</summary>{order.items.map(item => <p key={item.id}>{item.title} × {item.quantity}</p>)}</details></div>)}
        </section>}
      </main>

      {showLogin && <div className="modal-backdrop" onClick={() => setShowLogin(false)}><form className="modal" onSubmit={submitLogin} onClick={e => e.stopPropagation()}>
        <button type="button" className="close" onClick={() => setShowLogin(false)}>×</button><h2>Welcome back</h2><p>Enter any name to simulate login.</p>
        <input autoFocus value={loginName} onChange={e => setLoginName(e.target.value)} placeholder="Your name" required/>
        <button className="primary full">Login</button>
      </form></div>}
      <footer>ReduxMart · Built with React and Redux Toolkit</footer>
    </div>
  );
}

function OrderSummary({ subtotal, discount, tax, total, onCheckout }) {
  return <aside className="summary"><h2>Order summary</h2><OrderTotals subtotal={subtotal} discount={discount} tax={tax} total={total}/><button className="primary full" onClick={onCheckout}>Proceed to checkout</button></aside>;
}
function OrderTotals({ subtotal, discount, tax, total }) {
  return <><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Discount (10% on ₹2,000+)</span><b>−{money(discount)}</b></div><div><span>Tax (5%)</span><b>{money(tax)}</b></div><div className="grand-total"><span>Total</span><b>{money(total)}</b></div></>;
}
