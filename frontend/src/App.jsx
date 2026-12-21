import { useState, useEffect } from "react";
import "./App.css";

const categories = ["All", "Burgers", "Pizza", "Sides", "Drinks"];

function App() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState({});
  const [showCart, setShowCart] = useState(false);
  const [foods, setFoods] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const response = await fetch("http://localhost:5050/api/menu");

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();
        setFoods(data.foods);
      } catch (err) {
        console.error("Failed to load menu:", err);
        setError("Unable to load the menu. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchFoods();
  }, []);

  const filteredFoods = foods.filter((food) => {
    const matchesCategory =
      selectedCategory === "All" ||
      food.category === selectedCategory;

    const matchesSearch = food.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const cartItems = foods.filter((food) => cart[food.id] > 0);

  const cartCount = cartItems.reduce(
    (total, food) => total + cart[food.id],
    0
  );

  const total = cartItems.reduce(
    (sum, food) => sum + food.price * cart[food.id],
    0
  );

  function addToCart(id) {
    setCart((previous) => ({
      ...previous,
      [id]: (previous[id] || 0) + 1,
    }));
  }

  function changeQuantity(id, amount) {
    setCart((previous) => {
      const nextQuantity = (previous[id] || 0) + amount;
      const updated = { ...previous };

      if (nextQuantity <= 0) {
        delete updated[id];
      } else {
        updated[id] = nextQuantity;
      }

      return updated;
    });
  }

  
async function placeOrder() {
  if (cartCount === 0) return;

  const customerName = prompt("Enter your full name:");
  if (!customerName || !customerName.trim()) {
    alert("Please enter your name.");
    return;
  }

  const customerPhone = prompt("Enter your phone number:");
  if (!customerPhone || !customerPhone.trim()) {
    alert("Please enter your phone number.");
    return;
  }

  const customerAddress = prompt("Enter your delivery address:");
  if (!customerAddress || !customerAddress.trim()) {
    alert("Please enter your delivery address.");
    return;
  }

  const items = Object.entries(cart).map(([foodId, quantity]) => {
    const food = foods.find((item) => item.id === Number(foodId));

    return {
      foodId: Number(foodId),
      name: food.name,
      price: food.price,
      quantity,
    };
  });

  try {
    const response = await fetch("http://localhost:5050/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        items,
        totalAmount: total,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to place order.");
    }

    alert(
      `Order placed successfully!\nOrder ID: ${data.order?._id || data.order?._id}\nTotal: ₹${total}`
    );

    setCart({});
    setShowCart(false);
  } catch (error) {
    console.error("Order placement failed:", error);
    alert("Could not place order: " + error.message);
  }
}


  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">🍽️</span>
          Foodie<span>Express</span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#menu">Menu</a>
          <a href="#about">About</a>
        </nav>

        <button
          className="cart-button"
          onClick={() => setShowCart(!showCart)}
        >
          🛒 Cart
          <span className="cart-count">{cartCount}</span>
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              FRESH FOOD, HAPPY MOOD ✨
            </span>

            <h1>
              Your cravings,
              <br />
              <span>delivered with love.</span>
            </h1>

            <p>
              Discover delicious food, choose your favourites,
              and order your next meal in just a few clicks.
            </p>

            <a href="#menu" className="primary-button">
              Explore Menu →
            </a>

            <div className="hero-stats">
              <div>
                <strong>8+</strong>
                <span>Delicious dishes</span>
              </div>
              <div>
                <strong>4.8 ★</strong>
                <span>Customer rating</span>
              </div>
              <div>
                <strong>Easy</strong>
                <span>Online ordering</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-circle">
              <span>🍔</span>
              <span>🍕</span>
              <span>🍟</span>
              <div className="hero-food">🍱</div>
            </div>
            <div className="floating-note">
              <span>🔥</span>
              <div>
                <strong>Made fresh</strong>
                <small>Just for you</small>
              </div>
            </div>
          </div>
        </section>

        <section className="menu-section" id="menu">
          <div className="section-heading">
            <div>
              <span className="eyebrow">OUR MENU</span>
              <h2>Find your favourite</h2>
              <p>Good food. Great mood. Every single time.</p>
            </div>

            <label className="search-box">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search food..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          <div className="category-list">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  selectedCategory === category
                    ? "category active"
                    : "category"
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
{loading && <p>Loading menu...</p>}

{error && (
  <p className="empty-message">{error}</p>
)}
          <div className="food-grid">
            {filteredFoods.map((food) => (
              <article className="food-card" key={food.id}>
                <div className={`food-image food-${food.id}`}>
                  <span className="food-emoji">{food.emoji}</span>
                  <span className="rating">★ {food.rating}</span>
                </div>

                <div className="food-details">
                  <span className="food-category">
                    {food.category}
                  </span>

                  <h3>{food.name}</h3>
                  <p>{food.description}</p>

                  <div className="food-footer">
                    <strong>₹{food.price}</strong>

                    {cart[food.id] ? (
                      <div className="quantity-control">
                        <button
                          onClick={() => changeQuantity(food.id, -1)}
                          aria-label={`Remove one ${food.name}`}
                        >
                          −
                        </button>
                        <span>{cart[food.id]}</span>
                        <button
                          onClick={() => changeQuantity(food.id, 1)}
                          aria-label={`Add one ${food.name}`}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        className="add-button"
                        onClick={() => addToCart(food.id)}
                      >
                        + Add
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {!loading && !error && filteredFoods.length === 0 && (
            <p className="empty-message">
              No food items found. Try another search.
            </p>
          )}
        </section>

        <section className="about-section" id="about">
          <span>❤️ Made for food lovers</span>
          <h2>Good food, made simple.</h2>
          <p>
            Browse our menu, add your favourites to the cart,
            and place a demo order with FoodieExpress.
          </p>
        </section>
      </main>

      {showCart && (
        <div className="cart-overlay" onClick={() => setShowCart(false)}>
          <section
            className="cart-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cart-heading">
              <h2>Your Cart ({cartCount})</h2>
              <button
                className="close-button"
                onClick={() => setShowCart(false)}
              >
                ✕
              </button>
            </div>

            {cartItems.length === 0 ? (
              <p className="empty-cart">
                Your cart is empty. Add something delicious!
              </p>
            ) : (
              <>
                <div className="cart-items">
                  {cartItems.map((food) => (
                    <div className="cart-item" key={food.id}>
                      <span className="cart-food-emoji">
                        {food.emoji}
                      </span>

                      <div className="cart-item-info">
                        <strong>{food.name}</strong>
                        <span>₹{food.price} each</span>
                        <div className="quantity-control">
                          <button
                            onClick={() => changeQuantity(food.id, -1)}
                          >
                            −
                          </button>
                          <span>{cart[food.id]}</span>
                          <button
                            onClick={() => changeQuantity(food.id, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <strong>
                        ₹{food.price * cart[food.id]}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <span>Total</span>
                  <strong>₹{total}</strong>
                </div>

                <button
                  className="checkout-button"
                  onClick={placeOrder}
                >
                  Place Demo Order · ₹{total}
                </button>

                <p className="demo-note">
                  Demo only — no payment will be collected.
                </p>
              </>
            )}
          </section>
        </div>
      )}

      <footer className="footer">
        <a className="brand" href="#home">
          🍽️ Foodie<span>Express</span>
        </a>
        <p>© 2026 FoodieExpress · Your food, your way.</p>
      </footer>
    </div>
  );
}

export default App;