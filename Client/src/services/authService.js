
import API from "./api";

// User Login
export const loginUser = async (userData) => {
  try {
    const response = await API.post("/auth/login", userData);

    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
    }

    if (response.data.user) {
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );
    }

    return response.data;
  } catch (error) {
    throw error.response?.data || {
      message: "Login failed. Please try again.",
    };
  }
};

// User Registration
export const registerUser = async (userData) => {
  try {
    const response = await API.post("/auth/register", userData);

    return response.data;
  } catch (error) {
    throw error.response?.data || {
      message: "Registration failed. Please try again.",
    };
  }
};

// User Logout
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// Get Logged-in User
export const getCurrentUser = () => {
  const user = localStorage.getItem("user");

  return user ? JSON.parse(user) : null;
};