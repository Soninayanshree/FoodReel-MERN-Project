// Base API URL
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:5000/api");

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    USER_REGISTER: "/auth/user/register",
    USER_LOGIN: "/auth/user/login",
    USER_LOGOUT: "/auth/user/logout",
    USER_ME: "/auth/user/me",
    USER_UPDATE_ME: "/auth/user/me",
    VERIFY_EMAIL: "/auth/verify-email",
    RESEND_VERIFICATION: "/auth/resend-verification",
    PARTNER_REGISTER: "/auth/food-partner/register",
    PARTNER_LOGIN: "/auth/food-partner/login",
    PARTNER_LOGOUT: "/auth/food-partner/logout",
    PARTNER_ME: "/auth/food-partner/me",
    PARTNER_UPDATE_ME: "/auth/food-partner/me",
    ADMIN_LOGIN: "/auth/admin/login",
    ADMIN_LOGOUT: "/auth/admin/logout",
    ADMIN_ME: "/auth/admin/me",
  },

  FOOD: {
    GET_ALL: "/food",
    MY_REELS: "/food/my-reels",
    GET_BY_ID: (id) => `/food/${id}`,
    CREATE: "/food",
    UPDATE: (id) => `/food/${id}`,
    UPDATE_STATUS: (id) => `/food/${id}/status`,
    DELETE: (id) => `/food/${id}`,
    LIKE: "/food/like",
    SAVE: "/food/save",
    GET_SAVED: "/food/save",
  },

  COMMENT: {
    ADD: "/comment",
    GET_BY_FOOD_ID: (foodId) => `/comments/${foodId}`,
  },

  FOOD_PARTNER: {
    GET_BY_ID: (id) => `/food-partner/${id}`,
    FOLLOW: (id) => `/food-partner/${id}/follow`,
    FOLLOWERS: "/food-partner/followers",
    REMOVE_FOLLOWER: (userId) => `/food-partner/followers/${userId}`,
    DASHBOARD: "/food-partner/dashboard",
  },

  CONTACT: {
    SUBMIT: "/contact",
  },

  ADMIN: {
    DASHBOARD: "/admin/dashboard",
    FOOD_PARTNERS: "/admin/food-partners",
    APPROVE_PARTNER: (id) => `/admin/food-partners/${id}/approve`,
    REJECT_PARTNER: (id) => `/admin/food-partners/${id}/reject`,
    ACTIVATE_PARTNER: (id) => `/admin/food-partners/${id}/activate`,
    DEACTIVATE_PARTNER: (id) => `/admin/food-partners/${id}/deactivate`,
    USERS: "/admin/users",
    ACTIVATE_USER: (id) => `/admin/users/${id}/activate`,
    DEACTIVATE_USER: (id) => `/admin/users/${id}/deactivate`,
  },
};
