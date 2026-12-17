import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import {
  Utensils,
  LayoutDashboard,
  ShoppingBag,
  Users,
  ClipboardList,
  ChefHat,
  CreditCard,
  Package,
  BarChart3,
  QrCode,
  CalendarDays,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import "../styles/AdminLayout.css";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard, path: "/admin" },
    { name: "Menu Management", icon: Utensils, path: "/admin-menu" },
    { name: "Orders / Waiter", icon: ShoppingBag, path: "/waiter" },
    { name: "Reservations", icon: CalendarDays, path: "/reservation" },
    { name: "Tables", icon: ClipboardList, path: "/tables" },
    { name: "Kitchen", icon: ChefHat, path: "/kitchen" },
    { name: "Billing", icon: CreditCard, path: "/billing" },
    { name: "Inventory", icon: Package, path: "/inventory" },
    { name: "Sales Reports", icon: BarChart3, path: "/reports" },
    { name: "Staff Management", icon: Users, path: "/staff" },
    { name: "QR Management", icon: QrCode, path: "/qr-management" },
    { name: "Settings", icon: Settings, path: "/settings" },
  ];

  const currentPage =
    menuItems.find((item) => item.path === location.pathname)?.name ||
    "Dashboard";

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <div className="admin-shell">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-shell-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >

        <div className="admin-shell-brand">
          <Utensils size={29} />
          <h2>DineFlow</h2>

          <button
            className="admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <p className="admin-shell-heading">MAIN MENU</p>

        <nav className="admin-shell-navigation">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                className={({ isActive }) =>
                  `admin-shell-nav-item ${
                    isActive ? "active" : ""
                  }`
                }
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

        </nav>

        <button
          className="admin-shell-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* Main Area */}
      <main className="admin-shell-main">

        {/* Topbar */}
        <header className="admin-shell-topbar">

          <div className="admin-shell-title">

            <button
              className="admin-open-sidebar"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <h1>{currentPage}</h1>
              <p>Welcome back, Admin!</p>
            </div>

          </div>

          <div className="admin-shell-profile">
            <div className="admin-shell-avatar">A</div>
            <span>Administrator</span>
          </div>

        </header>

        {/* Page Content */}
        <div className="admin-shell-content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}

export default AdminLayout;