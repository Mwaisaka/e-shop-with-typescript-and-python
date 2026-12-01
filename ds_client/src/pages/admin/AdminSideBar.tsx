import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Tags,
  Package,
  ShoppingBag,
  Users,
  ChevronRight,
  Store,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
} from "lucide-react";

interface SidebarProps {
  //   sidebarOpen: boolean;
  activeMenu: string;
  //   setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setActiveMenu: React.Dispatch<React.SetStateAction<string>>;
  onLogout?: () => void;
}

const menuItems = [
  {
    name: "Business Analytics",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    name: "category management",
    label: "Categories",
    icon: Tags,
  },
  {
    name: "product management",
    label: "Products",
    icon: Package,
  },
  {
    name: "order management",
    label: "Orders",
    icon: ShoppingBag,
  },
  {
    name: "user management",
    label: "Users",
    icon: Users,
  },
];

export default function AdminSideBar({
  //   sidebarOpen,
  activeMenu,
  //   setSidebarOpen,
  setActiveMenu,
  onLogout,
}: SidebarProps) {
  // Automatically initialize based on viewport width
  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.matchMedia("(min-width: 1024px)").matches,
  );

  // Automatically adjust sidebar when viewport changes
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleViewportChange = (event: MediaQueryListEvent) => {
      setSidebarOpen(event.matches);
    };

    mediaQuery.addEventListener("change", handleViewportChange);

    return () => {
      mediaQuery.removeEventListener("change", handleViewportChange);
    };
  }, []);
  return (
    <aside
      className={`
                relative flex flex-col shrink-0
                min-h-auto
                m-2 rounded-2xl
                bg-white dark:bg-gray-900
                border border-gray-200 dark:border-gray-800
                shadow-xl shadow-gray-200/50 dark:shadow-black/20
                transition-all duration-300 ease-in-out
                ${sidebarOpen ? "w-60" : "w-20"}
            `}
    >
      {/* Logo Section */}
      <div className="flex items-center justify-between px-5 py-6">
        {sidebarOpen && (
          <div className="flex items-center gap-3">
            <div
              className="
                            flex items-center justify-center
                            w-10 h-10 rounded-xl
                            bg-gradient-to-br from-blue-500 to-indigo-600
                            text-white shadow-lg shadow-blue-500/30
                        "
            >
              <Store size={22} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">
                Admin Panel
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Management
              </p>
            </div>
          </div>
        )}

        {!sidebarOpen && (
          <div
            className="
                        mx-auto flex items-center justify-center
                        w-10 h-10 rounded-xl
                        bg-gradient-to-br from-blue-500 to-indigo-600
                        text-white
                    "
          >
            <Store size={22} />
          </div>
        )}
      </div>
      {/* Navigation Heading */}
      {sidebarOpen && (
        <p
          className="
                    px-5 mb-3 mt-2
                    text-[10px] font-bold uppercase tracking-[2px]
                    text-gray-400 dark:text-gray-500
                "
        >
          Main Menu
        </p>
      )}
      {/* Navigation Items */}
      <nav className="flex-1 px-3 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeMenu === item.name;

          return (
            <button
              key={item.name}
              onClick={() => setActiveMenu(item.name)}
              title={!sidebarOpen ? item.label : undefined}
              className={`
                                group relative flex items-center
                                w-full rounded-xl px-3 py-3
                                transition-all duration-200
                                ${sidebarOpen ? "gap-3" : "justify-center"}
                                ${
                                  isActive
                                    ? "bg-gradient-to-r from-blue-300 to-indigo-400 text-white shadow-md shadow-blue-500/20"
                                    : "text-gray-800 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-blue-600 dark:hover:text-blue-400"
                                }
                            `}
            >
              <Icon
                size={20}
                strokeWidth={isActive ? 2.5 : 2}
                className="shrink-0"
              />

              {sidebarOpen && (
                <>
                  <span className="text-sm font-medium flex-1 text-left">
                    {item.label}
                  </span>

                  {isActive && <ChevronRight size={16} />}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div
        className="
                mx-3 mb-4 pt-4
                border-t border-gray-200 dark:border-gray-800
                space-y-2
            "
      >
        {/* Collapse Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="
                        flex items-center justify-center gap-3
                        w-full px-3 py-3 rounded-xl
                        text-gray-500 dark:text-gray-400
                        hover:bg-gray-100 dark:hover:bg-gray-800
                        transition-all duration-200
                    "
          title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          {sidebarOpen ? (
            <>
              <PanelLeftClose size={20} />
              <span className="text-sm font-medium flex-1 text-left">
                Collapse Sidebar
              </span>
            </>
          ) : (
            <PanelLeftOpen size={20} />
          )}
        </button>

        {/* Logout Button */}
        {onLogout && (
          <button
            onClick={onLogout}
            title={!sidebarOpen ? "Logout" : undefined}
            className={`
                            flex items-center w-full px-3 py-3
                            rounded-xl gap-3
                            text-red-500 hover:bg-red-50
                            dark:hover:bg-red-500/10
                            transition-all duration-200
                            ${!sidebarOpen && "justify-center"}
                        `}
          >
            <LogOut size={20} />

            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        )}
      </div>
    </aside>
  );
}
