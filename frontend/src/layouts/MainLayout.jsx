import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const MainLayout = () => {
  const location = useLocation();
  const isReelsPage = location.pathname.startsWith("/reels");

  return (
    <div className="min-h-screen flex flex-col bg-page">
      {!isReelsPage && <Navbar />}

      <main className="flex-1">
        <Outlet />
      </main>

      {!isReelsPage && <Footer />}
    </div>
  );
};

export default MainLayout;
