import React from "react";
import { useSelector } from "react-redux";
import { Toaster } from "sonner";
import "sonner/dist/styles.css";
import AppRoutes from "./routes/AppRoutes.jsx";
// import CustomCursor from "./components/CustomCursor.jsx";
import {
  useGetCurrentFoodPartnerQuery,
  useGetCurrentUserQuery,
} from "./store/apiSlice.js";

function App() {
  const { role } = useSelector((state) => state.auth);

  // Validate persisted session cookie on app load; 401 triggers auto-logout in apiSlice
  useGetCurrentUserQuery(undefined, { skip: role !== "user" });
  useGetCurrentFoodPartnerQuery(undefined, { skip: role !== "partner" });

  return (
    <>
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            fontFamily: "var(--font-sans)",
          },
        }}
      />
      {/* <CustomCursor /> */}
      <AppRoutes />
    </>
  );
}

export default App;
