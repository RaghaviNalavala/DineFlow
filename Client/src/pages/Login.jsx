import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import "../styles/Auth.css";
function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      const role = response.user?.role?.toLowerCase();
      const from = location.state?.from;

      if (
        role === "customer" &&
        ["/customer", "/reservation"].includes(from)
      ) {
        navigate(from, { replace: true });
        return;
      }

      const dashboards = {
        admin: "/admin",
        manager: "/admin",
        waiter: "/waiter",
        kitchen: "/kitchen",
        cashier: "/billing",
        customer: "/customer",
      };

      if (!dashboards[role]) {
        setError("Account role not recognized. Please contact the admin.");
        return;
      }

      navigate(dashboards[role], { replace: true });
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>Welcome Back!</h1>
        <p>Login to your DineFlow account.</p>

        <form onSubmit={handleSubmit} autoComplete="on">
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            name="email"
            autoComplete="username"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {error && <p role="alert">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p>
          New to DineFlow? <Link to="/register">Register</Link>
        </p>
        <Link to="/">Back to Home</Link>
      </div>
    </main>
  );
}

export default Login;