import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL } from "../constants/api.constant";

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
        url: "/auth/user/login",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me", "Saved"],
    }),
    userRegister: builder.mutation({
      query: (body) => ({
        url: "/auth/user/register",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me", "Saved"],
    }),
    partnerLogin: builder.mutation({
      query: (body) => ({
        url: "/auth/food-partner/login",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me"],
    }),
    partnerRegister: builder.mutation({
      query: (body) => ({
        url: "/auth/food-partner/register",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me"],
    }),
    userLogout: builder.mutation({
      query: () => ({
        url: "/auth/user/logout",
        method: "POST",
      }),
      invalidatesTags: ["Saved", "Me"],
    }),
    partnerLogout: builder.mutation({
      query: () => ({
        url: "/auth/food-partner/logout",
        method: "POST",
      }),
      invalidatesTags: ["Me"],
    }),
    getCurrentUser: builder.query({
      query: () => "/auth/user/me",
      transformResponse: (response) => response.user,
      providesTags: ["Me"],
    }),
    getCurrentFoodPartner: builder.query({
      query: () => "/auth/food-partner/me",
      transformResponse: (response) => response.foodPartner,
      providesTags: ["Me"],
    }),

    // --- FOOD / REELS ---
    getFoods: builder.query({
      query: () => "/food",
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
          url: "/food",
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
        url: "/food/like",
        method: "POST",
        body: { foodId },
      }),
      invalidatesTags: ["Food"],
    }),
    saveFood: builder.mutation({
      query: (foodId) => ({
        url: "/food/save",
        method: "POST",
        body: { foodId },
      }),
      invalidatesTags: ["Food", "Saved"],
    }),
    getSavedFoods: builder.query({
      query: () => "/food/save",
      transformResponse: (response) => response.savedFoods || [],
      providesTags: ["Saved"],
    }),

    // --- COMMENTS ---
    getComments: builder.query({
      query: (foodId) => `/comments/${foodId}`,
      transformResponse: (response) => response.comments || [],
      providesTags: (result, error, foodId) => [{ type: "Comment", id: foodId }],
    }),
    addComment: builder.mutation({
      query: ({ foodId, text }) => ({
        url: "/comment",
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
      query: (id) => `/food-partner/${id}`,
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
