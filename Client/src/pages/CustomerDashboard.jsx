import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  Utensils,
  Search,
  ShoppingCart,
  User,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  CheckCircle,
  Receipt,
} from "lucide-react";

import API from "../services/api";
import "../styles/CustomerDashboard.css";

function CustomerDashboard() {
  const [searchParams] = useSearchParams();

  const tableId = searchParams.get("table");
  const tableName = tableId ? "QR Table" : "Not Assigned";

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [foods, setFoods] = useState([]);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  // FETCH MENU
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/menu");

        const data = response.data;

        const menuItems = Array.isArray(data)
          ? data
          : data.menuItems ||
            data.menu ||
            data.items ||
            data.data ||
            [];

        if (!Array.isArray(menuItems)) {
          throw new Error("Invalid menu response from server.");
        }

        const formattedFoods = menuItems
          .filter((item) => item.isAvailable !== false)
          .map((item) => ({
            id: item._id || item.id,
            name: item.name,
            category: item.category || "Other",
            price: Number(item.price) || 0,
            image:
              item.image ||
              item.imageUrl ||
              "https://placehold.co/500x350?text=Food",
          }))
          .filter((item) => item.id);

        setFoods(formattedFoods);
      } catch (err) {
        console.error("Menu loading error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load menu. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  // CATEGORIES
  const categories = [
    "All",
    ...new Set(foods.map((food) => food.category)),
  ];

  // ADD TO CART
  const addToCart = (food) => {
    setError("");
    setOrderConfirmation(null);

    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item.id === food.id
      );

      if (existing) {
        return previousCart.map((item) =>
          item.id === food.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousCart, { ...food, quantity: 1 }];
    });
  };

  // UPDATE QUANTITY
  const updateQuantity = (id, amount) => {
    setOrderConfirmation(null);

    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // REMOVE ITEM
  const removeItem = (id) => {
    setOrderConfirmation(null);

    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };

  // BILL CALCULATIONS
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const gst = subtotal * 0.05;
  const serviceCharge = subtotal * 0.05;
  const total = subtotal + gst + serviceCharge;

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // SEARCH AND FILTER
  const filteredFoods = foods.filter(
    (food) =>
      food.name.toLowerCase().includes(search.toLowerCase()) &&
      (category === "All" || food.category === category)
  );

  // CUSTOMER DETAILS
  const handleCustomerChange = (e) => {
    const { name, value } = e.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // PLACE ORDER
  const placeOrder = async (e) => {
    e.preventDefault();

    setError("");

    if (cart.length === 0) {
      setError("Please add items to your cart.");
      return;
    }

    if (!customer.name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!/^[0-9]{10}$/.test(customer.phone.trim())) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      setPlacingOrder(true);

      const orderData = {
        customer: {
          name: customer.name.trim(),
          phone: customer.phone.trim(),
          email: customer.email.trim(),
        },
        tableId: tableId || null,
        tableName,
        items: cart.map((item) => ({
          menuItem: item.id,
          quantity: item.quantity,
        })),
        paymentMethod,
        specialInstructions: "",
      };

      const response = await API.post("/orders", orderData);

      const data = response.data;
      const order = data.order || data;

      setOrderConfirmation({
        orderId:
          order.orderNumber ||
          order.orderId ||
          order._id ||
          "Order Created",
        customer: { ...customer },
        tableName: order.tableName || tableName,
        paymentMethod: order.paymentMethod || paymentMethod,
        total: Number(order.totalAmount ?? order.total ?? total),
        status: order.orderStatus || order.status || "Pending",
      });

      setCart([]);

      setCustomer({
        name: "",
        phone: "",
        email: "",
      });

      setPaymentMethod("UPI");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      console.error("Order placement error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to place order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="customer-page">

      {/* HEADER */}
      <header className="customer-header">

        <Link to="/" className="customer-logo">
          <Utensils size={28} />
          <h2>DineFlow</h2>
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <a href="#menu">Menu</a>
          <a href="#cart">My Cart</a>
        </nav>

        <div className="customer-actions">
          <a href="#cart" aria-label="Shopping cart">
            <ShoppingCart size={21} />
            <span>{cartCount}</span>
          </a>

          <User size={22} />
        </div>

      </header>

      <main className="customer-container">

        {/* ERROR */}
        {error && (
          <div className="customer-error">
            {error}
            <button
              type="button"
              onClick={() => setError("")}
            >
              ×
            </button>
          </div>
        )}

        {/* ORDER CONFIRMATION */}
        {orderConfirmation && (
          <section className="order-confirmation">

            <CheckCircle size={55} />

            <h2>Order Placed Successfully!</h2>

            <p>Thank you for ordering with DineFlow.</p>

            <div className="confirmation-details">

              <h3>Order Details</h3>

              <p>
                <span>Order ID:</span>
                <strong>{orderConfirmation.orderId}</strong>
              </p>

              <p>
                <span>Customer:</span>
                <strong>{orderConfirmation.customer.name}</strong>
              </p>

              <p>
                <span>Phone:</span>
                <strong>{orderConfirmation.customer.phone}</strong>
              </p>

              <p>
                <span>Table:</span>
                <strong>{orderConfirmation.tableName}</strong>
              </p>

              <p>
                <span>Payment:</span>
                <strong>{orderConfirmation.paymentMethod}</strong>
              </p>

              <p>
                <span>Total:</span>
                <strong>
                  ₹{orderConfirmation.total.toFixed(2)}
                </strong>
              </p>

              <p>
                <span>Status:</span>
                <strong>{orderConfirmation.status}</strong>
              </p>

            </div>

            <button
              className="new-order-btn"
              onClick={() => setOrderConfirmation(null)}
            >
              Place Another Order
            </button>

          </section>
        )}

        {/* WELCOME BANNER */}
        <section className="customer-banner">

          <div>
            <p>WELCOME TO DINEFLOW</p>

            <h1>
              Delicious Food,
              <br />
              <span>Happy Moments.</span>
            </h1>

            <p>
              Discover amazing food and order your favourites.
            </p>

            <a href="#menu" className="customer-btn">
              Explore Menu
            </a>
          </div>

        </section>

        {/* QR TABLE */}
        {tableId && (
          <div className="customer-table-badge">
            <Utensils size={18} />
            Ordering for: {tableName}
          </div>
        )}

        {/* MENU */}
        <section id="menu" className="food-section">

          <div className="food-heading">

            <div>
              <p>EXPLORE OUR MENU</p>
              <h2>Popular Dishes</h2>
            </div>

            <div className="food-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search dishes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

          </div>

          {/* CATEGORIES */}
          <div className="food-categories">

            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={
                  category === item ? "category-active" : ""
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}

          </div>

          {/* FOOD CARDS */}
          <div className="food-grid">

            {loading ? (
              <p>Loading menu...</p>
            ) : (
              <>
                {filteredFoods.map((food) => (
                  <div className="food-card" key={food.id}>

                    <img src={food.image} alt={food.name} />

                    <div className="food-details">

                      <span>{food.category}</span>

                      <h3>{food.name}</h3>

                      <div className="food-bottom">

                        <h3>₹{food.price}</h3>

                        <button
                          type="button"
                          onClick={() => addToCart(food)}
                          aria-label={`Add ${food.name} to cart`}
                        >
                          <Plus size={19} />
                        </button>

                      </div>

                    </div>

                  </div>
                ))}

                {filteredFoods.length === 0 && (
                  <p>No dishes found.</p>
                )}
              </>
            )}

          </div>

        </section>

        {/* CART */}
        <section id="cart" className="customer-cart">

          <div className="cart-heading">
            <ShoppingCart size={24} />
            <h2>Your Shopping Cart</h2>
            <span>{cartCount} Items</span>
          </div>

          {cart.length === 0 ? (
            <p>
              Your cart is empty. Add some delicious food!
            </p>
          ) : (
            <>

              {cart.map((item) => (
                <div className="cart-item" key={item.id}>

                  <div>
                    <h3>{item.name}</h3>
                    <p>₹{item.price} each</p>
                  </div>

                  <div className="quantity-controls">

                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, -1)}
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, 1)}
                    >
                      <Plus size={15} />
                    </button>

                  </div>

                  <strong>
                    ₹{item.price * item.quantity}
                  </strong>

                  <button
                    type="button"
                    className="remove-item"
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 size={18} />
                  </button>

                </div>
              ))}

              {/* BILL SUMMARY */}
              <div className="customer-bill-summary">

                <h3>
                  <Receipt size={20} />
                  Bill Summary
                </h3>

                <div>
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                <div>
                  <span>GST (5%)</span>
                  <span>₹{gst.toFixed(2)}</span>
                </div>

                <div>
                  <span>Service Charge (5%)</span>
                  <span>₹{serviceCharge.toFixed(2)}</span>
                </div>

                <div className="customer-grand-total">
                  <strong>Total Amount</strong>
                  <strong>₹{total.toFixed(2)}</strong>
                </div>

              </div>

              {/* CHECKOUT */}
              <form
                className="customer-checkout"
                onSubmit={placeOrder}
              >

                <h2>
                  <User size={21} />
                  Customer Details
                </h2>

                <div className="checkout-grid">

                  <input
                    type="text"
                    name="name"
                    placeholder="Your Full Name"
                    value={customer.name}
                    onChange={handleCustomerChange}
                    required
                  />

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone Number"
                    value={customer.phone}
                    onChange={handleCustomerChange}
                    pattern="[0-9]{10}"
                    title="Enter a valid 10-digit phone number"
                    required
                  />

                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address (Optional)"
                    value={customer.email}
                    onChange={handleCustomerChange}
                  />

                </div>

                <h2>
                  <CreditCard size={21} />
                  Select Payment Method
                </h2>

                <div className="payment-options">

                  {["UPI", "Cash", "Card"].map((method) => (
                    <label
                      key={method}
                      className={
                        paymentMethod === method
                          ? "payment-selected"
                          : ""
                      }
                    >

                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method}
                        checked={paymentMethod === method}
                        onChange={(e) =>
                          setPaymentMethod(e.target.value)
                        }
                      />

                      {method}

                    </label>
                  ))}

                </div>

                <button
                  type="submit"
                  className="place-order-btn"
                  disabled={placingOrder || loading}
                >
                  {placingOrder
                    ? "Placing Order..."
                    : `Place Order · ₹${total.toFixed(2)}`}
                </button>

              </form>

            </>
          )}

        </section>

      </main>

      {/* FOOTER */}
      <footer className="customer-footer">
        <h2>DineFlow</h2>
        <p>Smart Restaurant Management Suite</p>
        <p>© 2026 DineFlow. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default CustomerDashboard;