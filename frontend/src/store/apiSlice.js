import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { toast } from "sonner";
import { API_BASE_URL, API_ENDPOINTS } from "../constants/api.constant";
import { ROLES } from "../constants/roles.constant";
import { clearAuth, setAccountDeactivated } from "./authSlice";

const AUTH_EXEMPT_PATHS = new Set([
  API_ENDPOINTS.AUTH.USER_LOGIN,
  API_ENDPOINTS.AUTH.USER_REGISTER,
  API_ENDPOINTS.AUTH.PARTNER_LOGIN,
  API_ENDPOINTS.AUTH.PARTNER_REGISTER,
  API_ENDPOINTS.AUTH.ADMIN_LOGIN,
  API_ENDPOINTS.AUTH.VERIFY_EMAIL,
  API_ENDPOINTS.AUTH.RESEND_VERIFICATION,
]);

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
});

const baseQueryWithAuth = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result?.error?.status === 401) {
    const requestUrl = typeof args === "string" ? args : args?.url || "";
    const isAuthAttempt = AUTH_EXEMPT_PATHS.has(requestUrl);
    const hasActiveSession = Boolean(api.getState()?.auth?.role);

    if (!isAuthAttempt && hasActiveSession) {
      const errorMessage =
        result.error?.data?.message || "Session expired. Please login again.";

      api.dispatch(clearAuth());
      api.dispatch(apiSlice.util.resetApiState());
      toast.error(errorMessage, { id: "auth-session-expired" });
    }
  }

  if (
    result?.error?.status === 403 &&
    result?.error?.data?.code === "ACCOUNT_DEACTIVATED"
  ) {
    const authState = api.getState()?.auth;
    const prevRole = authState?.role;
    const alreadyOpen = Boolean(authState?.deactivatedRedirectTo);
    const redirectTo =
      prevRole === ROLES.ADMIN
        ? "/admin/login"
        : prevRole === ROLES.FOOD_PARTNER
          ? "/food-partner/login"
          : "/user/login";

    if (prevRole) {
      api.dispatch(clearAuth());
      api.dispatch(apiSlice.util.resetApiState());
    }
    if (!alreadyOpen) {
      api.dispatch(setAccountDeactivated(redirectTo));
    }
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Food", "MyReels", "Comment", "Partner", "Saved", "Me", "Dashboard"],
  endpoints: (builder) => ({
    // --- AUTH ---
    userLogin: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.USER_LOGIN,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me", "Saved", "Partner"],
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
    verifyEmail: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.VERIFY_EMAIL,
        method: "POST",
        body,
      }),
    }),
    resendVerification: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.RESEND_VERIFICATION,
        method: "POST",
        body,
      }),
    }),
    userLogout: builder.mutation({
      query: () => ({
        url: API_ENDPOINTS.AUTH.USER_LOGOUT,
        method: "POST",
      }),
      invalidatesTags: ["Saved", "Me", "Partner"],
    }),
    partnerLogout: builder.mutation({
      query: () => ({
        url: API_ENDPOINTS.AUTH.PARTNER_LOGOUT,
        method: "POST",
      }),
      invalidatesTags: ["Me"],
    }),
    adminLogin: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.ADMIN_LOGIN,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Me"],
    }),
    adminLogout: builder.mutation({
      query: () => ({
        url: API_ENDPOINTS.AUTH.ADMIN_LOGOUT,
        method: "POST",
      }),
      invalidatesTags: ["Me"],
    }),
    getCurrentAdmin: builder.query({
      query: () => API_ENDPOINTS.AUTH.ADMIN_ME,
      transformResponse: (response) => response.admin,
      providesTags: ["Me"],
    }),
    getCurrentUser: builder.query({
      query: () => API_ENDPOINTS.AUTH.USER_ME,
      transformResponse: (response) => response.user,
      providesTags: ["Me"],
    }),
    updateCurrentUser: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.USER_UPDATE_ME,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Me"],
    }),
    getCurrentFoodPartner: builder.query({
      query: () => API_ENDPOINTS.AUTH.PARTNER_ME,
      transformResponse: (response) => response.foodPartner,
      providesTags: ["Me"],
    }),
    updateCurrentFoodPartner: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.AUTH.PARTNER_UPDATE_ME,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Me", "Partner"],
    }),

    // --- FOOD / REELS ---
    getFoods: builder.query({
      query: () => API_ENDPOINTS.FOOD.GET_ALL,
      transformResponse: (response) => response.foodItems || response || [],
      providesTags: ["Food"],
    }),
    searchFoods: builder.query({
      query: ({ q = "", page = 1, limit = 6 } = {}) => {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(limit));
        if (q.trim()) params.set("q", q.trim());
        return `${API_ENDPOINTS.FOOD.GET_ALL}?${params.toString()}`;
      },
      transformResponse: (response) => ({
        foodItems: response.foodItems || [],
        pagination: response.pagination || null,
      }),
      providesTags: ["Food"],
    }),
    getMyReels: builder.query({
      query: ({ page = 1, limit = 8, q = "", status = "" } = {}) => {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(limit));
        if (q.trim()) params.set("q", q.trim());
        if (status) params.set("status", status);
        return `${API_ENDPOINTS.FOOD.MY_REELS}?${params.toString()}`;
      },
      transformResponse: (response) => ({
        foodItems: response.foodItems || [],
        pagination: response.pagination || null,
      }),
      providesTags: ["MyReels"],
    }),
    getFoodById: builder.query({
      query: (id) => API_ENDPOINTS.FOOD.GET_BY_ID(id),
      transformResponse: (response) => response.food,
      providesTags: (result, error, id) => [{ type: "Food", id }],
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
      invalidatesTags: ["Food", "MyReels", "Dashboard"],
    }),
    updateFood: builder.mutation({
      query: ({ id, ...body }) => ({
        url: API_ENDPOINTS.FOOD.UPDATE(id),
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        "Food",
        "MyReels",
        "Dashboard",
        { type: "Food", id },
      ],
    }),
    updateFoodStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: API_ENDPOINTS.FOOD.UPDATE_STATUS(id),
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (result, erro, { id }) => ["Food", "MyReels", "Dashboard", { type: "Food", id }],
    }),
    deleteFood: builder.mutation({
      query: (id) => ({
        url: API_ENDPOINTS.FOOD.DELETE(id),
        method: "DELETE",
      }),
      invalidatesTags: ["Food", "MyReels", "Saved", "Dashboard"],
    }),
    likeFood: builder.mutation({
      query: (foodId) => ({
        url: API_ENDPOINTS.FOOD.LIKE,
        method: "POST",
        body: { foodId },
      }),
      invalidatesTags: ["Food", "MyReels"],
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
    followPartner: builder.mutation({
      query: (id) => ({
        url: API_ENDPOINTS.FOOD_PARTNER.FOLLOW(id),
        method: "PUT",
      }),
      invalidatesTags: (result, error, id) => [{ type: "Partner", id }],
    }),
    unfollowPartner: builder.mutation({
      query: (id) => ({
        url: API_ENDPOINTS.FOOD_PARTNER.FOLLOW(id),
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [{ type: "Partner", id }],
    }),

    // --- PARTNER DASHBOARD ---
    getFoodPartnerDashboard: builder.query({
      query: () => API_ENDPOINTS.FOOD_PARTNER.DASHBOARD,
      transformResponse: (response) => ({
        stats: response.stats,
        recentReels: response.recentReels || [],
        recentComments: response.recentComments || [],
      }),
      providesTags: ["Dashboard"],
    }),
    removeFollower: builder.mutation({
      query: (userId) => ({
        url: API_ENDPOINTS.FOOD_PARTNER.REMOVE_FOLLOWER(userId),
        method: "DELETE",
      }),
      invalidatesTags: ["Dashboard"],
    }),
    getMyFollowers: builder.query({
      query: ({ page = 1, limit = 6 } = {}) => {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(limit));
        return `${API_ENDPOINTS.FOOD_PARTNER.FOLLOWERS}?${params.toString()}`;
      },
      transformResponse: (response) => ({
        followers: response.followers || [],
        pagination: response.pagination || {
          totalItems: 0,
          totalPages: 0,
          currentPage: 1,
          limit: 6,
          hasNextPage: false,
          hasPrevPage: false,
        },
      }),
      providesTags: ["Dashboard"],
    }),
    removeFollower: builder.mutation({
      query: (userId) => ({
        url: API_ENDPOINTS.FOOD_PARTNER.REMOVE_FOLLOWER(userId),
        method: "DELETE",
      }),
      invalidatesTags: ["Dashboard"],
    }),

    // --- CONTACT ---
    submitContactEnquiry: builder.mutation({
      query: (body) => ({
        url: API_ENDPOINTS.CONTACT.SUBMIT,
        method: "POST",
        body,
      }),
    }),

    // --- ADMIN ---
    getAdminDashboard: builder.query({
      query: () => API_ENDPOINTS.ADMIN.DASHBOARD,
      transformResponse: (response) => response?.stats || null,
      providesTags: ["Dashboard"],
    }),
    getAdminFoodPartners: builder.query({
      query: ({ page = 1, limit = 10, status = "" } = {}) => {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(limit));
        if (status) params.set("status", status);
        return `${API_ENDPOINTS.ADMIN.FOOD_PARTNERS}?${params.toString()}`;
      },
      transformResponse: (response) => ({
        foodPartners: response?.foodPartners || [],
        pagination: response?.pagination || {
          totalItems: 0,
          totalPages: 0,
          currentPage: 1,
          limit: 10,
          hasNextPage: false,
          hasPrevPage: false,
        },
      }),
      providesTags: ["Dashboard", "Partner"],
    }),
    approveFoodPartner: builder.mutation({
      query: (id) => ({
        url: API_ENDPOINTS.ADMIN.APPROVE_PARTNER(id),
        method: "PATCH",
      }),
      invalidatesTags: ["Dashboard", "Partner"],
    }),
    rejectFoodPartner: builder.mutation({
      query: (id) => ({
        url: API_ENDPOINTS.ADMIN.REJECT_PARTNER(id),
        method: "PATCH",
      }),
      invalidatesTags: ["Dashboard", "Partner"],
    }),
    activateFoodPartner: builder.mutation({
      query: (id) => ({
        url: API_ENDPOINTS.ADMIN.ACTIVATE_PARTNER(id),
        method: "PATCH",
      }),
      invalidatesTags: ["Dashboard", "Partner"],
    }),
    deactivateFoodPartner: builder.mutation({
      query: (id) => ({
        url: API_ENDPOINTS.ADMIN.DEACTIVATE_PARTNER(id),
        method: "PATCH",
      }),
      invalidatesTags: ["Dashboard", "Partner"],
    }),
    getAdminUsers: builder.query({
      query: ({ page = 1, limit = 10, q = "", isActive = "" } = {}) => {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(limit));
        if (q.trim()) params.set("q", q.trim());
        if (isActive !== "") params.set("isActive", isActive);
        return `${API_ENDPOINTS.ADMIN.USERS}?${params.toString()}`;
      },
      transformResponse: (response) => ({
        users: response?.users || [],
        pagination: response?.pagination || {
          totalItems: 0,
          totalPages: 0,
          currentPage: 1,
          limit: 10,
          hasNextPage: false,
          hasPrevPage: false,
        },
      }),
      providesTags: ["Dashboard"],
    }),
    activateUser: builder.mutation({
      query: (id) => ({
        url: API_ENDPOINTS.ADMIN.ACTIVATE_USER(id),
        method: "PATCH",
      }),
      invalidatesTags: ["Dashboard"],
    }),
    deactivateUser: builder.mutation({
      query: (id) => ({
        url: API_ENDPOINTS.ADMIN.DEACTIVATE_USER(id),
        method: "PATCH",
      }),
      invalidatesTags: ["Dashboard"],
    }),
  }),
});

export const {
  useUserLoginMutation,
  useUserRegisterMutation,
  usePartnerLoginMutation,
  usePartnerRegisterMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
  useUserLogoutMutation,
  usePartnerLogoutMutation,
  useAdminLoginMutation,
  useAdminLogoutMutation,
  useGetCurrentAdminQuery,
  useGetCurrentUserQuery,
  useUpdateCurrentUserMutation,
  useGetCurrentFoodPartnerQuery,
  useUpdateCurrentFoodPartnerMutation,
  useGetFoodsQuery,
  useSearchFoodsQuery,
  useGetMyReelsQuery,
  useGetFoodByIdQuery,
  useCreateFoodMutation,
  useUpdateFoodMutation,
  useUpdateFoodStatusMutation,
  useDeleteFoodMutation,
  useLikeFoodMutation,
  useSaveFoodMutation,
  useGetSavedFoodsQuery,
  useGetCommentsQuery,
  useAddCommentMutation,
  useGetPartnerProfileQuery,
  useFollowPartnerMutation,
  useUnfollowPartnerMutation,
  useGetFoodPartnerDashboardQuery,
  useGetMyFollowersQuery,
  useRemoveFollowerMutation,
  useSubmitContactEnquiryMutation,
  useGetAdminDashboardQuery,
  useGetAdminFoodPartnersQuery,
  useApproveFoodPartnerMutation,
  useRejectFoodPartnerMutation,
  useActivateFoodPartnerMutation,
  useDeactivateFoodPartnerMutation,
  useGetAdminUsersQuery,
  useActivateUserMutation,
  useDeactivateUserMutation,
} = apiSlice;
