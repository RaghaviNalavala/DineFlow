import { BrowserRouter, Routes, Route } from "react-router-dom";

// Components
import AdminLayout from "./components/AdminLayout";

// Public Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Menu from "./pages/Menu";
import CustomerDashboard from "./pages/CustomerDashboard";

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import AdminMenuManagement from "./pages/AdminMenuManagement";
import Reservation from "./pages/Reservation";
import WaiterDashboard from "./pages/WaiterDashboard";
import KitchenDashboard from "./pages/KitchenDashboard";
import Billing from "./pages/Billing";
import Inventory from "./pages/Inventory";
import SalesReport from "./pages/SalesReport";
import StaffManagement from "./pages/StaffManagement";
import TableManagement from "./pages/TableManagement";
import QRManagement from "./pages/QRManagement";
import SettingsPage from "./pages/Settings";
import Orders from "./pages/Order";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/customer" element={<CustomerDashboard />} />

        {/* Shared Admin Layout */}
        <Route element={<AdminLayout />}>

          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/orders" element={<Orders />} />

          <Route
            path="/admin-menu"
            element={<AdminMenuManagement />}
          />

          <Route path="/reservation" element={<Reservation />} />

          <Route
            path="/waiter"
            element={<WaiterDashboard />}
          />

          <Route
            path="/kitchen"
            element={<KitchenDashboard />}
          />

          <Route
            path="/billing"
            element={<Billing />}
          />

          <Route
            path="/inventory"
            element={<Inventory />}
          />

          <Route
            path="/reports"
            element={<SalesReport />}
          />

          <Route
            path="/staff"
            element={<StaffManagement />}
          />

          <Route
            path="/tables"
            element={<TableManagement />}
          />

          <Route
            path="/qr-management"
            element={<QRManagement />}
          />

          <Route
            path="/settings"
            element={<SettingsPage />}
          />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;