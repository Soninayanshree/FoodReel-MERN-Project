// Base API URL
export const API_BASE_URL = "http://localhost:5000/api";

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
  },

  FOOD: {
    GET_ALL: "/food",
    LIKE: "/food/like",
    SAVE: "/food/save",
  },

  COMMENT: {
    ADD: "/comment",
    GET_BY_FOOD_ID: (foodId) => `/comments/${foodId}`,
  },
};