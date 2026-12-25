import { createSlice } from "@reduxjs/toolkit";
import { ROLES } from "../constants/roles.constant";

const STORAGE_KEY = "rasaroute_auth";

const loadStoredAuth = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { role: null, user: null };
    const parsed = JSON.parse(raw);
    const storedRole =
      parsed?.role === "partner" ? ROLES.FOOD_PARTNER : parsed?.role;
    return {
      role: storedRole || null,
      user: parsed?.user || null,
    };
  } catch {
    return { role: null, user: null };
  }
};

const initialState = {
  ...loadStoredAuth(),
  deactivatedRedirectTo: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuth: (state, action) => {
      state.role = action.payload?.role || null;
      state.user = action.payload?.user || null;
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ role: state.role, user: state.user })
        );
      } catch {
        // ignore storage errors
      }
    },
    clearAuth: (state) => {
      state.role = null;
      state.user = null;
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    },
    setAccountDeactivated: (state, action) => {
      state.deactivatedRedirectTo = action.payload || "/user/login";
    },
    clearAccountDeactivated: (state) => {
      state.deactivatedRedirectTo = null;
    },
  },
});

export const {
  setAuth,
  clearAuth,
  setAccountDeactivated,
  clearAccountDeactivated,
} = authSlice.actions;
export default authSlice.reducer;
