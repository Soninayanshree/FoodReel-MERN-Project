import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL, API_ENDPOINTS } from "../constants/api.constant";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    credentials: "include",
  }),
  tagTypes: ["Food", "Comment", "Partner", "Saved", "Me"],
  endpoints: (builder) => ({
    // --- AUTH ---
    userLogin: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.USER_LOGIN,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me", "Saved"],
    }),
    userRegister: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.USER_REGISTER,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me", "Saved"],
    }),
    partnerLogin: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.PARTNER_LOGIN,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me"],
    }),
    partnerRegister: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.PARTNER_REGISTER,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me"],
    }),
    userLogout: builder.mutation({
      query: () => ({
        url: API_ENDPOINTS.AUTH.USER_LOGOUT,
        method: "POST",
      }),
      invalidatesTags: ["Saved", "Me"],
    }),
    partnerLogout: builder.mutation({
      query: () => ({
        url: API_ENDPOINTS.AUTH.PARTNER_LOGOUT,
        method: "POST",
      }),
      invalidatesTags: ["Me"],
    }),
    getCurrentUser: builder.query({
      query: () => API_ENDPOINTS.AUTH.USER_ME,
      transformResponse: (response) => response.user,
      providesTags: ["Me"],
    }),
    getCurrentFoodPartner: builder.query({
      query: () => API_ENDPOINTS.AUTH.PARTNER_ME,
      transformResponse: (response) => response.foodPartner,
      providesTags: ["Me"],
    }),

    // --- FOOD / REELS ---
    getFoods: builder.query({
      query: () => API_ENDPOINTS.FOOD.GET_ALL,
      transformResponse: (response) => response.foodItems || response || [],
      providesTags: ["Food"],
    }),
    createFood: builder.mutation({
      query: (arg) => {
        const isFormData = arg instanceof FormData;
        const body = isFormData ? arg : arg.formData;
        const idempotencyKey =
          (!isFormData && arg.idempotencyKey) ||
          (typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

        return {
          url: API_ENDPOINTS.FOOD.CREATE,
          method: "POST",
          body,
          headers: {
            "Idempotency-Key": idempotencyKey,
          },
        };
      },
      invalidatesTags: ["Food"],
    }),
    likeFood: builder.mutation({
      query: (foodId) => ({
        url: API_ENDPOINTS.FOOD.LIKE,
        method: "POST",
        body: { foodId },
      }),
      invalidatesTags: ["Food"],
    }),
    saveFood: builder.mutation({
      query: (foodId) => ({
        url: API_ENDPOINTS.FOOD.SAVE,
        method: "POST",
        body: { foodId },
      }),
      invalidatesTags: ["Food", "Saved"],
    }),
    getSavedFoods: builder.query({
      query: () => API_ENDPOINTS.FOOD.GET_SAVED,
      transformResponse: (response) => response.savedFoods || [],
      providesTags: ["Saved"],
    }),

    // --- COMMENTS ---
    getComments: builder.query({
      query: (foodId) => API_ENDPOINTS.COMMENT.GET_BY_FOOD_ID(foodId),
      transformResponse: (response) => response.comments || [],
      providesTags: (result, error, foodId) => [{ type: "Comment", id: foodId }],
    }),
    addComment: builder.mutation({
      query: ({ foodId, text }) => ({
        url: API_ENDPOINTS.COMMENT.ADD,
        method: "POST",
        body: { foodId, text },
      }),
      invalidatesTags: (result, error, { foodId }) => [
        { type: "Comment", id: foodId },
        "Food",
      ],
    }),

    // --- PARTNER PROFILE ---
    getPartnerProfile: builder.query({
      query: (id) => API_ENDPOINTS.FOOD_PARTNER.GET_BY_ID(id),
      transformResponse: (response) => response.foodPartner,
      providesTags: (result, error, id) => [{ type: "Partner", id }],
    }),
  }),
});

export const {
  useUserLoginMutation,
  useUserRegisterMutation,
  usePartnerLoginMutation,
  usePartnerRegisterMutation,
  useUserLogoutMutation,
  usePartnerLogoutMutation,
  useGetCurrentUserQuery,
  useGetCurrentFoodPartnerQuery,
  useGetFoodsQuery,
  useCreateFoodMutation,
  useLikeFoodMutation,
  useSaveFoodMutation,
  useGetSavedFoodsQuery,
  useGetCommentsQuery,
  useAddCommentMutation,
  useGetPartnerProfileQuery,
} = apiSlice;
