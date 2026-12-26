import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const MainLayout = () => {
  const location = useLocation();
  const isReelsPage = location.pathname.startsWith("/reels");

  return (
    <div
      className={`flex flex-col bg-page ${
        isReelsPage
          ? "h-[100dvh] overflow-hidden lg:h-auto lg:min-h-screen lg:overflow-visible"
          : "min-h-screen"
      }`}
    >
      <div className={`sticky top-0 z-50 ${isReelsPage ? "hidden lg:block" : ""}`}>
        <Navbar />
      </div>

      <main className={`flex-1 ${isReelsPage ? "min-h-0 overflow-hidden lg:overflow-visible" : ""}`}>
        <Outlet />
      </main>

      {!isReelsPage && <Footer />}
    </div>
  );
};

export default MainLayout;
