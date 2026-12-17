import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Utensils,
  ArrowRight,
  Clock,
  Star,
  ShoppingBag,
  LogIn,
  UserPlus,
  LogOut,
  User,
} from "lucide-react";

import "../styles/Home.css";

function Home() {
  const navigate = useNavigate();

  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const foods = [
    {
      name: "Classic Burger",
      category: "Fast Food",
      price: "₹199",
      image:
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
    },
    {
      name: "Italian Pizza",
      category: "Italian",
      price: "₹299",
      image:
        "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=600",
    },
    {
      name: "Fresh Salad",
      category: "Healthy",
      price: "₹149",
      image:
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600",
    },
    {
      name: "Chicken Biriyani",
      category: "Indian",
      price: "₹249",
      image:
        "https://images.unsplash.com/photo-1604908177520-1f3e8c9b6f5d?w=600",
    },
  ];

  const handleProtectedAction = (path) => {
    if (!token) {
      navigate("/login", {
        state: { from: path },
      });
      return;
    }

    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    navigate("/");
  };

  return (
    <div className="home-page" id="home">
      {/* NAVBAR */}
      <nav className="home-navbar">
        <Link to="/" className="home-logo">
          <Utensils size={28} />
          <h2>DineFlow</h2>
        </Link>

        <div className="home-links">
          <Link to="/">Home</Link>
          <Link to="/menu">Menu</Link>
          <a href="#about">About</a>

          <button
            type="button"
            className="nav-reservation-btn"
            onClick={() => handleProtectedAction("/reservation")}
          >
            Reservation
          </button>
        </div>

        <div className="home-auth-buttons">
          {token ? (
            <>
              <span className="home-user">
                <User size={17} />
                {user?.name || "Customer"}
              </span>

              <button
                type="button"
                className="home-login-btn"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="home-login-btn">
                <LogIn size={17} />
                Login
              </Link>

              <Link to="/register" className="home-register-btn">
                <UserPlus size={17} />
                Register
              </Link>
            </>
          )}

          <button
            type="button"
            className="nav-order-btn"
            onClick={() => handleProtectedAction("/customer")}
          >
            <ShoppingBag size={17} />
            Order Now
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">
            <Star size={15} />
            WELCOME TO DINEFLOW
          </span>

          <h1>
            Experience The
            <span> Taste Of Perfection.</span>
          </h1>

          <p>
            Discover delicious food, amazing flavors
            and unforgettable dining experiences.
            Your perfect meal starts here.
          </p>

          <div className="hero-buttons">
            <Link to="/menu" className="explore-btn">
              Explore Menu
              <ArrowRight size={18} />
            </Link>

            <button
              type="button"
              className="reserve-btn"
              onClick={() => handleProtectedAction("/reservation")}
            >
              Book A Table
            </button>
          </div>

          <div className="hero-info">
            <div>
              <Clock size={20} />
              <span>Freshly Prepared</span>
            </div>

            <div>
              <Star size={20} />
              <span>Quality Food</span>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900"
            alt="Restaurant dining"
          />
        </div>
      </section>

      {/* POPULAR FOOD */}
      <section className="food-section" id="menu">
        <div className="section-heading">
          <span>OUR SPECIALITIES</span>
          <h2>Popular Dishes</h2>
          <p>Discover our most loved dishes.</p>
        </div>

        <div className="food-grid">
          {foods.map((food) => (
            <div className="food-card" key={food.name}>
              <img src={food.image} alt={food.name} />

              <div className="food-details">
                <span>{food.category}</span>
                <h3>{food.name}</h3>

                <div className="food-bottom">
                  <h3>{food.price}</h3>

                  <button
                    type="button"
                    aria-label={`Order ${food.name}`}
                    onClick={() =>
                      handleProtectedAction("/customer")
                    }
                  >
                    <ShoppingBag size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="home-menu-button">
          <Link to="/menu" className="explore-btn">
            View Full Menu
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* RESERVATION */}
      <section className="reservation-section" id="reservation">
        <div>
          <span>YOUR TABLE IS WAITING</span>
          <h2>Make Your Dining Experience Special</h2>
          <p>
            Reserve your table and enjoy delicious food.
          </p>
        </div>

        <button
          type="button"
          className="reserve-btn"
          onClick={() => handleProtectedAction("/reservation")}
        >
          Reserve Your Table
          <ArrowRight size={18} />
        </button>
      </section>

      {/* ABOUT */}
      <footer className="home-footer" id="about">
        <h2>DineFlow</h2>
        <p>Smart Restaurant Management Suite</p>
        <p>© 2026 DineFlow. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;