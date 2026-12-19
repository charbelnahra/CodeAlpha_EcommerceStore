import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Search,
  UserRound,
  Menu,
  X,
  LogOut,
  ChevronDown,
  ShoppingCart,
  LayoutDashboard,
  Heart,
} from "lucide-react";

import { FaInstagram, FaFacebookF } from "react-icons/fa";
import { useState, useEffect, useRef, useCallback } from "react";
import { api, getToken } from "../api";
import { useAuth } from "../auth/authContext";
import Logo from "./logo";

const announcements = [
  {
    title: "Discover Shteri",
    description: "Your favorite products, all in one place.",
  },
  {
    title: "Shopping Made Simple",
    description: "Find the products you love with ease.",
  },
  {
    title: "Explore Our Collection",
    description: "Discover electronics for your everyday life.",
  },
  {
    title: "A Better Shopping Experience",
    description: "Enjoy convenient and effortless online shopping.",
  },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);

  const loadCartCount = useCallback(async () => {
    if (!getToken()) {
      setCartCount(0);
      return;
    }

    try {
      const data = await api("/cart");

      const count = (data.items || []).reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0,
      );

      setCartCount(count);
    } catch (err) {
      console.error("Failed to load cart count:", err);
    }
  }, []);

  useEffect(() => {
    loadCartCount();

    const handleCartUpdate = () => {
      loadCartCount();
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, [loadCartCount]);

  const [categoriesVisible, setCategoriesVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [announcementIndex, setAnnouncementIndex] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const accountRef = useRef(null);

  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) return;

    navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);

    setSearchQuery("");
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setMenuOpen(false);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIndex((current) => (current + 1) % announcements.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setAccountOpen(false);
        setSearchOpen(false);
        setMobileSearchOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") {
      setCategoriesVisible(false);
      return;
    }

    const categoriesSection = document.getElementById("categories");

    if (!categoriesSection) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setCategoriesVisible(entry.isIntersecting);
      },
      {
        rootMargin: "-100px 0px -55% 0px",
        threshold: 0,
      },
    );

    observer.observe(categoriesSection);

    return () => observer.disconnect();
  }, [location.pathname]);

  const navClass = ({ isActive }) =>
    `relative py-2 text-[15px] font-medium tracking-wide transition-colors duration-300
    after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#C69B55]
    after:transition-all after:duration-300
    ${
      isActive
        ? "text-[#B18A4B] after:w-full"
        : "text-[#555555] after:w-0 hover:text-[#B18A4B] hover:after:w-full"
    }`;

  const closeMenu = () => setMenuOpen(false);

  const previousAnnouncement = () => {
    setAnnouncementIndex(
      (current) => (current - 1 + announcements.length) % announcements.length,
    );
  };

  const nextAnnouncement = () => {
    setAnnouncementIndex((current) => (current + 1) % announcements.length);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {/* Promotional slideshow */}
      <div className="relative flex min-h-[43px] items-center justify-center overflow-hidden bg-[#222222] px-12 text-center text-white">
        <div
          key={announcementIndex}
          className="flex animate-[announcementFade_700ms_ease_both] flex-wrap items-center justify-center gap-x-2 gap-y-1 py-2"
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D7B77E] sm:text-xs">
            {announcements[announcementIndex].title}
          </span>

          <span className="hidden text-[#777777] sm:inline">—</span>

          <span className="text-[10px] tracking-wide text-gray-300 sm:text-xs">
            {announcements[announcementIndex].description}
          </span>
        </div>

        <button
          type="button"
          aria-label="Previous announcement"
          onClick={previousAnnouncement}
          className="absolute left-3 flex h-8 w-8 items-center justify-center rounded-full text-[#C69B55] transition hover:bg-white/10 hover:text-white"
        />

        <button
          type="button"
          aria-label="Next announcement"
          onClick={nextAnnouncement}
          className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-full text-[#C69B55] transition hover:bg-white/10 hover:text-white"
        />
      </div>

      <style>{`
        @keyframes announcementFade {
          from {
            opacity: 0;
            transform: translateY(7px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      {/* Main navbar */}
      <header className="sticky top-0 z-50 border-b border-[#EAE5DC] bg-[#FAF9F6]/95 shadow-[0_3px_15px_rgba(0,0,0,0.025)] backdrop-blur-xl">
        <nav className="mx-auto flex h-[78px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-5 sm:px-6 lg:px-10">
          {/* Logo */}
          <Link to="/" className="shrink-0" onClick={closeMenu}>
            <Logo />
          </Link>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-7 xl:flex">
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>

            <a
              href="/#categories"
              className={navClass({ isActive: categoriesVisible })}
            >
              Categories
            </a>

            <NavLink to="/products" className={navClass}>
              Shop
            </NavLink>

            <NavLink to="/best-sellers" className={navClass}>
              Best Sellers
            </NavLink>

            <NavLink to="/about" className={navClass}>
              About
            </NavLink>
          </div>

          {/* Right actions */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            {/* Desktop Search */}
            <form
              onSubmit={handleSearch}
              className={`hidden items-center overflow-hidden rounded-full border transition-all duration-300 sm:flex ${
                searchOpen
                  ? "w-[230px] border-[#D7B377] bg-white"
                  : "w-10 border-transparent"
              }`}
            >
              {searchOpen && (
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="min-w-0 flex-1 bg-transparent py-2 pl-4 text-sm text-[#292929] outline-none placeholder:text-gray-400"
                />
              )}

              <button
                type="button"
                aria-label={searchOpen ? "Close search" : "Open search"}
                onClick={() => {
                  if (searchOpen && searchQuery.trim()) {
                    navigate(
                      `/products?search=${encodeURIComponent(searchQuery.trim())}`,
                    );
                    setSearchQuery("");
                    setSearchOpen(false);
                  } else if (searchOpen) {
                    setSearchOpen(false);
                    setSearchQuery("");
                  } else {
                    setSearchOpen(true);
                  }
                }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#777777] transition hover:bg-[#EEE8DD] hover:text-[#A47B3C]"
              >
                {searchOpen ? (
                  <X size={18} strokeWidth={1.6} />
                ) : (
                  <Search size={19} strokeWidth={1.7} />
                )}
              </button>
            </form>

            {/* Mobile Search Icon */}
            <button
              type="button"
              aria-label={mobileSearchOpen ? "Close search" : "Open search"}
              aria-expanded={mobileSearchOpen}
              onClick={() => {
                setMobileSearchOpen((open) => !open);
                setSearchQuery("");
                setMenuOpen(false);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#333333] transition hover:bg-[#EEE8DD] hover:text-[#A47B3C] sm:hidden"
            >
              {mobileSearchOpen ? <X size={20} /> : <Search size={20} />}
            </button>

            {/* Account */}
            <div ref={accountRef} className="relative hidden sm:block">
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((open) => !open)}
                className={`group flex h-11 items-center gap-2.5 rounded-full border px-3 transition-all duration-300 ${
                  accountOpen
                    ? "border-[#D7B377] bg-[#F5F0E8]"
                    : "border-transparent hover:border-[#EAE5DC] hover:bg-[#F5F0E8]"
                }`}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEE8DD] text-[#98733F] transition group-hover:bg-[#E8DCC7]">
                  <UserRound size={17} strokeWidth={1.7} />
                </span>

                <span className="flex flex-col items-start">
                  <span className="text-[10px] uppercase tracking-[0.13em] text-gray-400">
                    {user ? "Welcome back" : "Welcome"}
                  </span>

                  <span className="max-w-[100px] truncate text-xs font-semibold text-[#333333]">
                    {user ? user.name || "My Account" : "My Account"}
                  </span>
                </span>

                <ChevronDown
                  size={14}
                  className={`text-[#8F754F] transition-transform duration-300 ${
                    accountOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-[calc(100%+12px)] z-[60] w-[290px] animate-[announcementFade_180ms_ease_both] overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-[0_15px_45px_rgba(0,0,0,0.12)]">
                  {user ? (
                    <>
                      <div className="bg-[#F8F6F1] px-5 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EAE0CF] text-lg font-semibold text-[#98733F]">
                            {user.name?.charAt(0).toUpperCase() || (
                              <UserRound size={20} />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#292929]">
                              {user.name || "Welcome"}
                            </p>
                            <p className="mt-1 truncate text-xs text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-2">
                        <Link
                          to="/account"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#444444] transition hover:bg-[#F7F4EE] hover:text-[#A47B3C]"
                        >
                          <UserRound size={17} className="text-[#98733F]" />
                          My Account
                        </Link>

                        <Link
                          to="/wishlist"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#444444] transition hover:bg-[#F7F4EE] hover:text-[#A47B3C]"
                        >
                          <Heart size={17} className="text-[#98733F]" />
                          My Wishlist
                        </Link>

                        {user.role === "ADMIN" && (
                          <Link
                            to="/admin"
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#444444] transition hover:bg-[#F7F4EE] hover:text-[#A47B3C]"
                          >
                            <LayoutDashboard
                              size={17}
                              className="text-[#98733F]"
                            />
                            Admin Dashboard
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-[#EEEAE3] p-2">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            logout();
                          }}
                          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#B45353] transition hover:bg-red-50"
                        >
                          <LogOut size={17} />
                          Sign Out
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="px-5 py-5">
                        <p className="text-sm font-semibold text-[#292929]">
                          Welcome to SHTERI
                        </p>
                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          Sign in to manage your account and access your
                          wishlist.
                        </p>
                      </div>

                      <div className="space-y-2 border-t border-[#EEEAE3] p-4">
                        <Link
                          to="/login"
                          onClick={() => setAccountOpen(false)}
                          className="block rounded-full bg-[#292929] px-4 py-3 text-center text-xs font-semibold tracking-wide text-white transition hover:bg-[#A47B3C]"
                        >
                          SIGN IN
                        </Link>

                        <Link
                          to="/register"
                          onClick={() => setAccountOpen(false)}
                          className="block rounded-full border border-[#D9CBB5] px-4 py-3 text-center text-xs font-semibold tracking-wide text-[#98733F] transition hover:bg-[#F7F4EE]"
                        >
                          CREATE AN ACCOUNT
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Shopping cart */}
            <Link
              to="/cart"
              aria-label={`Shopping cart, ${cartCount} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#333333] transition hover:bg-[#EEE8DD] hover:text-[#A47B3C]"
            >
              <ShoppingCart size={20} strokeWidth={1.7} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-[#FAF9F6]">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Mobile menu button */}
            <button
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
              onClick={() => {
                setMenuOpen((open) => !open);
                setMobileSearchOpen(false);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#333333] transition hover:bg-[#EEE8DD] xl:hidden"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>

        {/* Mobile Search Bar */}
        {mobileSearchOpen && (
          <div className="border-t border-[#EAE5DC] bg-[#FAF9F6] px-4 py-3 shadow-sm sm:hidden">
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="min-w-0 flex-1 rounded-full border border-[#E5DED2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C69B55]"
              />

              <button
                type="submit"
                aria-label="Search products"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#292929] text-white transition hover:bg-[#A47B3C]"
              >
                <Search size={18} />
              </button>
            </form>
          </div>
        )}

        {/* Mobile navigation */}
        {menuOpen && (
          <div className="border-t border-[#EAE5DC] bg-[#FAF9F6] px-6 py-6 shadow-lg xl:hidden">
            <div className="flex flex-col gap-1">
              <NavLink
                to="/"
                end
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#EEE8DD] text-[#A47B3C]"
                      : "text-gray-700 hover:bg-[#F0EDE7]"
                  }`
                }
              >
                Home
              </NavLink>

              <a
                href="/#categories"
                onClick={closeMenu}
                className={`rounded-lg px-4 py-3 text-sm font-medium transition ${
                  categoriesVisible
                    ? "bg-[#EEE8DD] text-[#A47B3C] underline decoration-[#C69B55] decoration-2 underline-offset-4"
                    : "text-gray-700 hover:bg-[#F0EDE7]"
                }`}
              >
                Categories
              </a>

              <NavLink
                to="/products"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#EEE8DD] text-[#A47B3C]"
                      : "text-gray-700 hover:bg-[#F0EDE7]"
                  }`
                }
              >
                Shop
              </NavLink>

              <NavLink
                to="/wishlist"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-sm transition ${
                    isActive
                      ? "bg-[#EEE8DD] text-[#A47B3C]"
                      : "text-gray-700 hover:bg-[#F0EDE7]"
                  }`
                }
              >
                Wishlist
              </NavLink>

              <NavLink
                to="/best-sellers"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#EEE8DD] text-[#A47B3C]"
                      : "text-gray-700 hover:bg-[#F0EDE7]"
                  }`
                }
              >
                Best Sellers
              </NavLink>

              <NavLink
                to="/about"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-sm transition ${
                    isActive
                      ? "bg-[#EEE8DD] text-[#A47B3C]"
                      : "text-gray-700 hover:bg-[#F0EDE7]"
                  }`
                }
              >
                About
              </NavLink>

              <div className="my-3 border-t border-[#EAE5DC]" />

              {user ? (
                <>
                  <div className="mb-2 flex items-center gap-3 rounded-xl bg-[#F1EDE5] p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E3D7C3] font-semibold text-[#98733F]">
                      {user.name?.charAt(0).toUpperCase() || (
                        <UserRound size={18} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#292929]">
                        {user.name || "My Account"}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/account"
                    onClick={closeMenu}
                    className="rounded-lg px-4 py-3 text-sm text-gray-700 transition hover:bg-[#F0EDE7]"
                  >
                    My Account
                  </Link>

                  <Link
                    to="/wishlist"
                    onClick={closeMenu}
                    className="rounded-lg px-4 py-3 text-sm text-gray-700 transition hover:bg-[#F0EDE7]"
                  >
                    My Wishlist
                  </Link>

                  {user.role === "ADMIN" && (
                    <Link
                      to="/admin"
                      onClick={closeMenu}
                      className="rounded-lg px-4 py-3 text-sm text-gray-700 transition hover:bg-[#F0EDE7]"
                    >
                      Admin Dashboard
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      logout();
                    }}
                    className="flex items-center gap-2 rounded-lg px-4 py-3 text-left text-sm text-red-500 transition hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3 pt-2">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="rounded-full border border-[#C69B55] px-5 py-3 text-center text-sm font-medium text-[#A47B3C] transition hover:bg-[#EEE8DD]"
                  >
                    Sign In
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="rounded-full bg-[#222222] px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-[#C69B55]"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer id="about" className="bg-[#222222] px-6 py-14 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" className="inline-block">
              <h2 className="text-2xl font-bold tracking-tight">
                Shteri<span className="text-[#C69B55]"></span>
              </h2>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-7 text-gray-400">
              Discover products you love. Shop your favorites with a simple,
              convenient, and enjoyable shopping experience.
            </p>

            <div className="mt-5 flex items-center gap-4">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="text-gray-400 transition hover:text-[#C69B55]"
              >
                <FaInstagram size={19} />
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="text-gray-400 transition hover:text-[#C69B55]"
              >
                <FaFacebookF size={19} />
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 text-sm font-semibold tracking-wide text-white">
              Explore
            </h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link to="/" className="transition hover:text-[#C69B55]">
                Home
              </Link>

              <Link to="/products" className="transition hover:text-[#C69B55]">
                Shop
              </Link>

              <Link
                to="/#categories"
                className="transition hover:text-[#C69B55]"
              >
                Categories
              </Link>
            </div>
          </div>

          {/* My Account */}
          <div>
            <h3 className="mb-5 text-sm font-semibold tracking-wide text-white">
              My Account
            </h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link to="/login" className="transition hover:text-[#C69B55]">
                Login
              </Link>

              <Link to="/register" className="transition hover:text-[#C69B55]">
                Register
              </Link>

              <Link to="/account" className="transition hover:text-[#C69B55]">
                My Account
              </Link>

              <Link to="/wishlist" className="transition hover:text-[#C69B55]">
                My Wishlist
              </Link>

              <Link to="/cart" className="transition hover:text-[#C69B55]">
                Shopping Cart
              </Link>
            </div>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="mb-5 text-sm font-semibold tracking-wide text-white">
              Customer Service
            </h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link to="/contact" className="transition hover:text-[#C69B55]">
                Contact Us
              </Link>

              <Link to="/faq" className="transition hover:text-[#C69B55]">
                Frequently Asked Questions
              </Link>

              <Link
                to="/privacy-policy"
                className="transition hover:text-[#C69B55]"
              >
                Privacy Policy
              </Link>

              <Link to="/terms" className="transition hover:text-[#C69B55]">
                Terms & Conditions
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-center sm:flex-row">
          <p className="text-xs tracking-wide text-gray-500">
            © {new Date().getFullYear()} Shteri. All rights reserved.
          </p>

          <p className="text-xs text-gray-500">
            Made with care for a better shopping experience.
          </p>
        </div>
      </footer>
    </div>
  );
}
