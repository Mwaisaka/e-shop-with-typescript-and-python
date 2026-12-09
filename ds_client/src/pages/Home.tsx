import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import CategorySlider from "../components/home/CategorySlider";
import HeroBanner from "../components/home/HeroBanner";
import HomeProductsPage from "./HomeProductsPage";

export default function Home() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    const timer = setTimeout(() => {
      document.querySelector(location.hash)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 200);

    return () => clearTimeout(timer);
  }, [location]);

  return (
    <main className="min-h-screen overflow-hidden
      bg-gray-50 dark:bg-gray-950
      text-gray-900 dark:text-white
      transition-colors duration-300 rounded-2xl">

      <HeroBanner />

      <section className="max-w-[1600px] mx-auto
        px-4 sm:px-6 lg:px-8 py-10 sm:py-14">

        <CategorySlider />

      </section>

      <section id="products"
        className="scroll-mt-24 max-w-[1600px]
        mx-auto px-4 sm:px-6 lg:px-8 pb-14">

        <HomeProductsPage />

      </section>

    </main>
  );
}
