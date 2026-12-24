import React from "react";
import { useSelector } from "react-redux";
import { Toaster } from "sonner";
import "sonner/dist/styles.css";
import AppRoutes from "./routes/AppRoutes.jsx";
// import CustomCursor from "./components/CustomCursor.jsx";
import {
  useGetCurrentAdminQuery,
  useGetCurrentFoodPartnerQuery,
  useGetCurrentUserQuery,
} from "./store/apiSlice.js";
import { ROLES } from "./constants/roles.constant.js";

function App() {
  const { role } = useSelector((state) => state.auth);

  // Validate persisted session cookie on app load; 401 triggers auto-logout in apiSlice
  useGetCurrentUserQuery(undefined, { skip: role !== ROLES.USER });
  useGetCurrentFoodPartnerQuery(undefined, { skip: role !== ROLES.FOOD_PARTNER });
  useGetCurrentAdminQuery(undefined, { skip: role !== ROLES.ADMIN });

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
