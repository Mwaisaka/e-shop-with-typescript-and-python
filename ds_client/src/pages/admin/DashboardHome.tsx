import { useAuth } from "../../context/AuthContext";
import AdminSideBar from "./AdminSideBar";
import DashboardContent from "./DashboardContent";
import { useState } from "react";

export default function DashboardHome() {
  const { user, logout } = useAuth();
  const [activeMenu, setActiveMenu] = useState("Business Analytics");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-auto bg-gray-100 rounded-lg">
      <AdminSideBar
        sidebarOpen={sidebarOpen}
        activeMenu={activeMenu}
        setSidebarOpen={setSidebarOpen}
        setActiveMenu={setActiveMenu}
        onLogout={logout}
      />

      <div className="flex-1 flex flex-col">
        <header className="bg-gradient-to-r from-gray-100 to-gray-300  dark:from-gray-400 dark:to-gray-800 shadow p-4 m-2 flex justify-center items-center rounded-lg  dark:bg-gray-800 dark:text-white">
          <h1 className="text-xl font-bold capitalize">{activeMenu}</h1>
        </header>
        <DashboardContent activeMenu={activeMenu} />
      </div>
    </div>
  );
}
