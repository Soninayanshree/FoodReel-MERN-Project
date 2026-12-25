import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Toaster } from "sonner";
import "sonner/dist/styles.css";
import AppRoutes from "./routes/AppRoutes.jsx";
import Button from "./components/common/Button.jsx";
// import CustomCursor from "./components/CustomCursor.jsx";
import {
  useGetCurrentAdminQuery,
  useGetCurrentFoodPartnerQuery,
  useGetCurrentUserQuery,
} from "./store/apiSlice.js";
import { clearAccountDeactivated } from "./store/authSlice.js";
import { ROLES } from "./constants/roles.constant.js";

function App() {
  const dispatch = useDispatch();
  const { role, deactivatedRedirectTo } = useSelector((state) => state.auth);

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

      {deactivatedRedirectTo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deactivated-dialog-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E8DFCE] bg-white p-6 shadow-xl text-center">
            <h2
              id="deactivated-dialog-title"
              className="text-lg font-extrabold text-[#26265A]"
            >
              Account Deactivated
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Your account has been deactivated
            </p>
            <div className="mt-5 flex justify-center">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => {
                  const target = deactivatedRedirectTo;
                  dispatch(clearAccountDeactivated());
                  window.location.replace(target);
                }}
              >
                OK
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
