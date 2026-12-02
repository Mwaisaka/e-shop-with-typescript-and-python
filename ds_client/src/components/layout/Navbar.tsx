import { Link } from "react-router-dom";
import {
  Menu,
  X,
  ShoppingCart,
  Search,
  ChevronDown,
  User,
  Package,
  LogOut,
  LayoutDashboard,
  UserCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { fetchCategories } from "../../api/categories";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useSearchQuery } from "../../hooks/useSearchQuery";
import CartPreview from "../cart/CartPreview";
import ThemeToggle from "./ThemeToggle";

interface Category {
  id: number;
  name: string;
  slug: string;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const { q, category, setQuery } = useSearchQuery();

  const [categories, setCategories] = useState<Category[]>([]);
  const [mobile, setMobile] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  // Fetch categories once
  useEffect(() => {
    fetchCategories()
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  // Calculate cart quantity
  const itemCount = items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  const selectedCategory =
    categories.find((cat) => cat.slug === category)?.name || "Categories";

  const closeMobileMenu = () => {
    setMobile(false);
    setCategoriesOpen(false);
  };

  const handleLogout = () => {
    closeMobileMenu();
    setAccountOpen(false);
    logout();
  };

  const userName = user?.first_name
    ? user.first_name
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "Account";

  return (
    <nav
      className="
      sticky top-0 z-50 w-full
      bg-gray-300 dark:bg-gray-900
      border-b border-gray-200 dark:border-gray-800
      shadow-sm
      transition-colors duration-300
    "
    >
      {/* Main Navbar */}
      <div
        className="
        relative max-w-7xl mx-auto
        px-3 sm:px-4 lg:px-6
        py-3
        flex items-center justify-between
        gap-2 sm:gap-4
      "
      >
        {/* LEFT: Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="
              flex items-center
              bg-gradient-to-r from-gray-50 to-gray-400
              px-2 sm:px-4 py-2
              rounded-lg
              shadow-sm
            "
          >
            <span
              className="
              text-lg sm:text-xl lg:text-2xl
              italic font-bold
              text-indigo-600
              whitespace-nowrap
            "
            >
              Nzisa Fashions
            </span>
          </Link>

          {/* Desktop Categories */}
          <div className="hidden lg:block relative">
            <button
              onClick={() => setCategoriesOpen(!categoriesOpen)}
              className="
                flex items-center gap-2
                px-4 py-2 rounded-xl
                bg-gray-100 dark:bg-gray-800
                text-gray-800 dark:text-white
                hover:bg-gray-200 dark:hover:bg-gray-700
                transition
              "
              aria-expanded={categoriesOpen}
            >
              <span className="text-sm font-medium">{selectedCategory}</span>
              <ChevronDown
                size={16}
                className={`transition-transform ${
                  categoriesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {categoriesOpen && (
              <div
                className="
                absolute top-full left-0 mt-2
                w-56 max-h-80 overflow-y-auto
                bg-white dark:bg-gray-800
                border border-gray-200 dark:border-gray-700
                shadow-xl rounded-xl
                py-2 z-50
              "
              >
                <Link
                  to="/"
                  onClick={() => setCategoriesOpen(false)}
                  className="
                    block px-4 py-2 text-sm
                    hover:bg-gray-100 dark:hover:bg-gray-700
                  "
                >
                  All Categories
                </Link>

                {categories.map((c) => (
                  <Link
                    key={c.id}
                    to={`/?category=${c.slug}`}
                    onClick={() => setCategoriesOpen(false)}
                    className="
                      block px-4 py-2 text-sm
                      text-gray-700 dark:text-gray-200
                      hover:bg-gray-100 dark:hover:bg-gray-700
                    "
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CENTER: Desktop Search */}
        <div
          className="
          hidden lg:flex
          flex-1 max-w-md mx-4
          items-center
          bg-gray-100 dark:bg-gray-300
          rounded-xl px-3
        "
        >
          <Search size={19} className="text-gray-500 shrink-0" />

          <input
            type="text"
            value={q}
            placeholder="Search products, categories..."
            onChange={(e) => setQuery("q", e.target.value)}
            className="
              w-full min-w-0
              bg-transparent outline-none
              px-3 py-2
              text-sm text-black
            "
          />
        </div>

        {/* RIGHT: Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Shopping Cart */}
          <div
            className="relative"
            onMouseEnter={() => {
              if (window.matchMedia("(min-width: 1024px)").matches) {
                setShowCart(true);
              }
            }}
            onMouseLeave={() => setShowCart(false)}
          >
            <button
              onClick={() => setShowCart(!showCart)}
              className="
                relative p-2 rounded-xl
                text-gray-700 dark:text-white
                hover:bg-gray-200 dark:hover:bg-gray-800
                transition
              "
              aria-label="Shopping cart"
            >
              <ShoppingCart size={23} />

              {itemCount > 0 && (
                <span
                  className="
                  absolute -top-1 -right-1
                  flex items-center justify-center
                  min-w-5 h-5 px-1
                  bg-red-500 text-white
                  text-[10px] font-bold
                  rounded-full
                "
                >
                  {itemCount}
                </span>
              )}
            </button>

            {showCart && (
              <div
                className="
                absolute right-0 top-full mt-2
                w-[min(340px,calc(100vw-24px))]
                z-50
              "
              >
                <CartPreview />
              </div>
            )}
          </div>

          {/* Desktop Account */}
          <div className="hidden lg:block relative">
            {user ? (
              <div className="relative group">
                <button
                  onClick={() => setAccountOpen(!accountOpen)}
                  className="
                    flex items-center gap-2
                    px-3 py-2 rounded-xl
                    text-sm font-medium
                    hover:bg-gray-200 dark:hover:bg-gray-800
                    text-gray-800 dark:text-white
                  "
                  aria-expanded={accountOpen}
                >
                  <UserCircle size={21} />
                  <span>Hi, {userName}</span>
                  <ChevronDown size={15} />
                </button>

                <div
                  className={`
                  absolute right-0 top-full mt-1
                  w-48 bg-white dark:bg-gray-800
                  border border-gray-200 dark:border-gray-700
                  shadow-xl rounded-xl py-2 z-50
                  ${accountOpen ? "block" : "hidden group-hover:block group-focus-within:block"}
                `}
                >
                  <Link
                    to="/profile/"
                    onClick={() => setAccountOpen(false)}
                    className="
                      flex items-center gap-2 px-4 py-2
                      text-sm hover:bg-gray-100 dark:hover:bg-gray-700
                    "
                  >
                    <User size={17} />
                    My Profile
                  </Link>

                  <Link
                    to="/my-orders/"
                    onClick={() => setAccountOpen(false)}
                    className="
                      flex items-center gap-2 px-4 py-2
                      text-sm hover:bg-gray-100 dark:hover:bg-gray-700
                    "
                  >
                    <Package size={17} />
                    My Orders
                  </Link>

                  {user.is_staff && (
                    <Link
                      to="/admin/dashboardhome/"
                      onClick={() => setAccountOpen(false)}
                      className="
                        flex items-center gap-2 px-4 py-2
                        text-sm text-indigo-600 dark:text-indigo-400
                        hover:bg-gray-100 dark:hover:bg-gray-700
                      "
                    >
                      <LayoutDashboard size={17} />
                      Admin Dashboard
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="
                      flex items-center gap-2 w-full
                      px-4 py-2 text-sm text-red-500
                      hover:bg-gray-100 dark:hover:bg-gray-700
                    "
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login/"
                  className="
                    px-4 py-2 rounded-xl
                    border border-indigo-600
                    text-indigo-600 dark:text-white
                    text-sm hover:bg-indigo-50 dark:hover:bg-gray-800
                  "
                >
                  Sign in
                </Link>

                <Link
                  to="/register/"
                  className="
                    px-4 py-2 rounded-xl
                    bg-indigo-600 text-white
                    text-sm hover:bg-indigo-700
                  "
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile / Tablet Menu Button */}
          <button
            onClick={() => setMobile(!mobile)}
            className="
              lg:hidden p-2 rounded-xl
              text-gray-700 dark:text-white
              hover:bg-gray-200 dark:hover:bg-gray-800
              transition
            "
            aria-label={mobile ? "Close menu" : "Open menu"}
            aria-expanded={mobile}
          >
            {mobile ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* MOBILE / TABLET MENU */}
      {mobile && (
        <div
          className="
          lg:hidden
          absolute top-full left-0 w-full
          max-h-[calc(100vh-70px)] overflow-y-auto
          bg-white dark:bg-gray-900
          border-t border-gray-200 dark:border-gray-800
          shadow-xl z-50
        "
        >
          <div className="max-w-7xl mx-auto p-4 space-y-4">
            {/* Mobile Search */}
            <div
              className="
              flex items-center gap-2
              bg-gray-100 dark:bg-gray-800
              rounded-xl px-3
              border border-gray-200 dark:border-gray-700
            "
            >
              <Search size={19} className="text-gray-500" />

              <input
                type="text"
                value={q}
                placeholder="Search products, categories..."
                onChange={(e) => setQuery("q", e.target.value)}
                className="
                  w-full min-w-0 py-3
                  bg-transparent outline-none
                  text-sm text-gray-900 dark:text-white
                "
              />
            </div>

            {/* Mobile Categories */}
            <div>
              <button
                onClick={() => setCategoriesOpen(!categoriesOpen)}
                className="
                  flex items-center justify-between
                  w-full px-3 py-3 rounded-lg
                  bg-gray-100 dark:bg-gray-800
                  font-medium text-gray-800 dark:text-white
                "
                aria-expanded={categoriesOpen}
              >
                <span>{selectedCategory}</span>

                <ChevronDown
                  size={18}
                  className={`transition-transform ${
                    categoriesOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {categoriesOpen && (
                <div
                  className="
                  mt-2 rounded-lg
                  bg-gray-50 dark:bg-gray-800/50
                  max-h-48 overflow-y-auto
                "
                >
                  <Link
                    to="/"
                    onClick={closeMobileMenu}
                    className="
                      block px-4 py-3 text-sm
                      hover:bg-gray-100 dark:hover:bg-gray-700
                    "
                  >
                    All Categories
                  </Link>

                  {categories.map((c) => (
                    <Link
                      key={c.id}
                      to={`/?category=${c.slug}`}
                      onClick={closeMobileMenu}
                      className="
                        block px-4 py-3 text-sm
                        hover:bg-gray-100 dark:hover:bg-gray-700
                      "
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Account Links */}
            {user ? (
              <div className="space-y-1">
                <div
                  className="
                  px-3 py-2 text-sm font-semibold
                  text-gray-500 dark:text-gray-400
                "
                >
                  Hello, {userName}
                </div>

                <Link
                  to="/profile/"
                  onClick={closeMobileMenu}
                  className="
                    flex items-center gap-3 px-3 py-3 rounded-lg
                    hover:bg-gray-100 dark:hover:bg-gray-800
                  "
                >
                  <User size={19} />
                  My Profile
                </Link>

                <Link
                  to="/my-orders/"
                  onClick={closeMobileMenu}
                  className="
                    flex items-center gap-3 px-3 py-3 rounded-lg
                    hover:bg-gray-100 dark:hover:bg-gray-800
                  "
                >
                  <Package size={19} />
                  My Orders
                </Link>

                {user.is_staff && (
                  <Link
                    to="/admin/dashboardhome/"
                    onClick={closeMobileMenu}
                    className="
                      flex items-center gap-3 px-3 py-3 rounded-lg
                      text-indigo-600 dark:text-indigo-400
                      hover:bg-gray-100 dark:hover:bg-gray-800
                    "
                  >
                    <LayoutDashboard size={19} />
                    Admin Dashboard
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="
                    flex items-center gap-3 w-full
                    px-3 py-3 rounded-lg
                    text-red-500
                    hover:bg-red-50 dark:hover:bg-red-500/10
                  "
                >
                  <LogOut size={19} />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login/"
                  onClick={closeMobileMenu}
                  className="
                    text-center px-4 py-3 rounded-xl
                    border border-indigo-600 text-indigo-600
                    dark:text-white
                  "
                >
                  Sign in
                </Link>

                <Link
                  to="/register/"
                  onClick={closeMobileMenu}
                  className="
                    text-center px-4 py-3 rounded-xl
                    bg-indigo-600 text-white
                    hover:bg-indigo-700
                  "
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
