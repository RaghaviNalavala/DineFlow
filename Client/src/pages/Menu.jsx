import { useState, useEffect } from "react";
import { Search, ShoppingCart, Plus } from "lucide-react";
import API from "../services/api";
import "../styles/Menu.css";

function Menu() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [foods, setFoods] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Menu Items from Backend
  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/menu");

      const data = response.data;

      const menuItems =
        data.menuItems ||
        data.menu ||
        data.items ||
        data.data ||
        data;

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
          description: item.description || "Delicious food prepared fresh.",
        }));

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

  // Dynamic Categories
  const categories = [
    "All",
    ...new Set(foods.map((food) => food.category)),
  ];

  // Search and Category Filter
  const filteredFoods = foods.filter((food) => {
    const matchesSearch = food.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || food.category === category;

    return matchesSearch && matchesCategory;
  });

  // Add to Cart
  const addToCart = (food) => {
    setCart((previous) => {
      const existing = previous.find(
        (item) => item.id === food.id
      );

      if (existing) {
        return previous.map((item) =>
          item.id === food.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { ...food, quantity: 1 }];
    });
  };

  // Cart Count
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <div className="menu-page">

      {/* Header */}
      <header className="menu-header">
        <h2>Dine<span>Flow</span></h2>

        <div className="menu-cart">
          <ShoppingCart size={22} />
          <span>{cartCount}</span>
        </div>
      </header>

      {/* Heading */}
      <section className="menu-heading">
        <p>OUR MENU</p>
        <h1>Discover Our Delicious Food</h1>
        <span>Fresh ingredients. Amazing taste. Every time.</span>
      </section>

      {/* Search and Categories */}
      <section className="menu-controls">

        <div className="menu-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search your favourite food..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="menu-categories">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

      </section>

      {/* Loading */}
      {loading && (
        <p className="menu-message">Loading menu items...</p>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="menu-error">
          <p>{error}</p>
          <button onClick={fetchMenu}>Try Again</button>
        </div>
      )}

      {/* Food Cards */}
      {!loading && !error && (
        <section className="food-grid">

          {filteredFoods.length > 0 ? (
            filteredFoods.map((food) => (
              <div className="food-card" key={food.id}>

                <img src={food.image} alt={food.name} />

                <div className="food-details">

                  <span className="food-category">
                    {food.category}
                  </span>

                  <h3>{food.name}</h3>
                  <p>{food.description}</p>

                  <div className="food-bottom">

                    <h3>₹{food.price}</h3>

                    <button onClick={() => addToCart(food)}>
                      <Plus size={17} />
                      Add
                    </button>

                  </div>

                </div>
              </div>
            ))
          ) : (
            <p className="no-food">No food items found.</p>
          )}

        </section>
      )}

    </div>
  );
}

export default Menu;