import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import { Toaster } from "react-hot-toast";
import ScrollToTop from "./components/common/ScrollToTop";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div
            className="
            min-h-screen w-full
            flex flex-col
            bg-gray-200 dark:bg-gray-800
            text-gray-900 dark:text-white
            transition-colors duration-300
          "
          >
            {/* Navigation */}
            <Navbar />

            {/* Toast Notifications */}
            <Toaster
              position="top-right"
              reverseOrder={false}
              toastOptions={{
                duration: 3000,
                style: {
                  maxWidth: "calc(100vw - 32px)",
                },
              }}
            />

            {/* Main Content */}
            <div
              className="
              w-full flex-1
              max-w-7xl mx-auto
              px-3 sm:px-4 md:px-6 lg:px-8
              py-4 sm:py-5 md:py-6
            "
            >
              <ScrollToTop />

              <main
                className="
                w-full min-w-0
                overflow-x-hidden
              "
              >
                <AppRoutes />
              </main>
            </div>

            {/* Footer */}
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
