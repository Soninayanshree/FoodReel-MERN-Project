import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const MainLayout = () => {
  const location = useLocation();
  const isReelsPage = location.pathname.startsWith("/reels");

  return (
    <div className="min-h-screen flex flex-col bg-page">
      <div className={`sticky top-0 z-50 ${isReelsPage ? "hidden lg:block" : ""}`}>
        <Navbar />
      </div>

      <main className="flex-1">
        <Outlet />
      </main>

      {!isReelsPage && <Footer />}
    </div>
  );
};

export default MainLayout;
