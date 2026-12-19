import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/authContext";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tags,
  Users,
  CreditCard,
  Truck,
  TicketPercent,
  Store,
  LogOut,
  Menu,
  X,
  MessageSquareText,
} from "lucide-react";
import { useState } from "react";

const navigation = [
  { name: "Overview", path: "/admin", icon: LayoutDashboard, end: true },
  { name: "Products", path: "/admin/products", icon: Package },
  { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
  { name: "Categories", path: "/admin/categories", icon: Tags },
  { name: "Customers", path: "/admin/users", icon: Users },
  { name: "Reviews", path: "/admin/reviews", icon: MessageSquareText },
  { name: "Payments", path: "/admin/payments", icon: CreditCard },
  { name: "Shipping", path: "/admin/shipping", icon: Truck },
  { name: "Coupons", path: "/admin/coupons", icon: TicketPercent },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#292929]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 xl:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#EAE6DD] bg-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } xl:translate-x-0`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-[#EEEAE2] px-7">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Shteri<span className="text-[#C69B55]"></span>
            </h2>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B18A4B]">
              Admin Panel
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="xl:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[12px] font-bold uppercase tracking-[0.18em] text-gray-400">
            Management
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition ${
                    isActive
                      ? "bg-[#F5F0E7] text-[#A17A3E]"
                      : "text-[#666666] hover:bg-[#F8F7F4] hover:text-[#292929]"
                  }`
                }
              >
                <Icon size={18} strokeWidth={1.8} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#EEEAE2] p-4">
          <button
            onClick={() => navigate("/")}
            className="mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-[13px] text-gray-600 hover:bg-gray-50"
          >
            <Store size={18} />
            View Store
          </button>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium text-red-500 hover:bg-red-50"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-h-screen xl:pl-[260px]">
        {/* Top navbar */}
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-[#EAE6DD] bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-[#444444] xl:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="mt-1 text-lg font-semibold text-[#292929]">
                Admin Dashboard
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="block text right">
              <p className="text-sm font-semibold text-[#292929] text-center">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs text-gray-400">Administrator</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2EBDD] text-sm font-bold text-[#A17A3E]">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="mx-auto w-full max-w-[1600px] p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
