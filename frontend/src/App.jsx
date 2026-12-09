import React from "react";
import { Toaster } from "sonner";
import "sonner/dist/styles.css";
import AppRoutes from "./routes/AppRoutes.jsx";

function App() {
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
      <AppRoutes />
    </>
  );
}

export default App;
