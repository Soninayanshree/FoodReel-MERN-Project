import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ROLES } from '../constants/roles.constant'

import AuthPage from '../features/auth/AuthPage'
import AdminLogin from '../features/admin/AdminLogin'
import AdminLayout from '../layouts/AdminLayout'
import MainLayout from '../layouts/MainLayout'
import Home from '../features/reels/Home'
import Saved from '../features/saved/Saved'
import Profile from '../features/profile/Profile'
import FoodPartnerPublicProfile from '../features/food-partner/FoodPartnerPublicProfile'
import ContactUs from '../features/contact/ContactUs'
import CreateFood from '../features/food-partner/CreateFood'
import MyReels from '../features/food-partner/MyReels'
import PartnerDashboard from '../features/food-partner/PartnerDashboard'
import Followers from '../features/food-partner/Followers'
import LandingPage from '../features/landing/LandingPage'

const PartnerRoute = ({ children }) => {
  const { role } = useSelector((state) => state.auth);

  if (!role) {
    return <Navigate to="/food-partner/login" replace />;
  }

  if (role !== ROLES.FOOD_PARTNER) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AdminRoute = ({ children }) => {
  const { role } = useSelector((state) => state.auth);

  if (!role) {
    return <Navigate to="/admin/login" replace />;
  }

  if (role !== ROLES.ADMIN) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AdminSectionPlaceholder = ({ title, description }) => (
  <div className="bg-white border border-[#E8DFCE] rounded-2xl p-6 sm:p-8 shadow-xs">
    <p className="text-[11px] font-bold uppercase tracking-wider text-[#B35E08]">
      Admin Console
    </p>
    <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-navy">{title}</h1>
    <p className="mt-1.5 text-sm text-muted-text">{description}</p>
  </div>
);

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* Unified Authentication Routes */}
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/login" element={<AuthPage initialMode="login" />} />
        <Route path="/register" element={<AuthPage initialMode="register" />} />
        <Route path="/user/register" element={<AuthPage initialMode="register" initialRole="user" />} />
        <Route path="/user/login" element={<AuthPage initialMode="login" initialRole="user" />} />
        <Route path="/food-partner/register" element={<AuthPage initialMode="register" initialRole="partner" />} />
        <Route path="/food-partner/login" element={<AuthPage initialMode="login" initialRole="partner" />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Console */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="dashboard"
            element={
              <AdminSectionPlaceholder
                title="Admin Dashboard"
                description="Overview metrics for Food Partners, Users, and Food Reels will appear here in Step 3."
              />
            }
          />
          <Route
            path="food-partners"
            element={
              <AdminSectionPlaceholder
                title="Food Partner Management"
                description="Partner listing, approval, and activation controls will appear here in Step 4."
              />
            }
          />
          <Route
            path="users"
            element={
              <AdminSectionPlaceholder
                title="User Management"
                description="Registered user listing, search, and activation controls will appear here in Step 5."
              />
            }
          />
        </Route>

        {/* Dedicated Food Partner Dashboard (standalone sidebar layout, partner-only) */}
        {/* <Route
          path="/dashboard"
          element={
            <PartnerRoute>
              <PartnerDashboard />
            </PartnerRoute>
          }
        /> */}

        <Route element={<MainLayout />}>
          {/* Public website routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/reels" element={<Home />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/contact" element={<ContactUs />} />

          {/* Food Partner Dashboard */}
          <Route
            path="/dashboard"
            element={
              <PartnerRoute>
                <PartnerDashboard />
              </PartnerRoute>
            }
          />
          <Route
            path="/followers"
            element={
              <PartnerRoute>
                <Followers />
              </PartnerRoute>
            }
          />

          {/* Other existing routes */}
          <Route path="/create-food" element={<CreateFood />} />
          <Route path="/my-reels" element={<MyReels />} />
          <Route path="/food-partner/:id" element={<FoodPartnerPublicProfile />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default AppRoutes
