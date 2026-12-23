import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  LuEye,
  LuEyeOff,
  LuLock,
  LuMail,
  LuShieldCheck,
  LuX,
} from "react-icons/lu";
import { useAdminLoginMutation } from "../../store/apiSlice";
import { setAuth } from "../../store/authSlice";
import { BRAND } from "../../config/brand";
import { ROLES } from "../../constants/roles.constant";
import RasaRouteLogo from "../../assets/images/rasaroute-logo.png";
import Button from "../../components/common/Button";

const AdminLogin = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [adminLogin, { isLoading }] = useAdminLoginMutation();

  if (role === ROLES.ADMIN) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setError("");

    try {
      const res = await adminLogin({
        email: email.trim(),
        password,
      }).unwrap();

      dispatch(
        setAuth({
          role: res?.admin?.role || ROLES.ADMIN,
          user: res?.admin || null,
        })
      );
      toast.success(res?.message || "Welcome back, Admin!");
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      const errMsg =
        err?.data?.message ||
        "Invalid credentials. Please check your email and password.";
      setError(errMsg);
      toast.error(errMsg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-4 py-8">
      <div className="relative w-full max-w-md bg-white rounded-tl-4xl rounded-br-4xl border border-[var(--color-border)] shadow-xl p-6 sm:p-8">
        <Link
          to="/"
          aria-label="Return home"
          className="absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded-full bg-cream-light text-navy hover:bg-cream transition-colors"
        >
          <LuX className="w-4 h-4" />
        </Link>

        <div className="text-center space-y-2 mb-6">
          <Link to="/" className="inline-block">
            <img
              src={RasaRouteLogo}
              alt={BRAND.name}
              className="h-9 w-auto object-contain mx-auto"
            />
          </Link>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cream text-brand-deep text-[11px] font-bold">
            <LuShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Portal</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-navy tracking-tight">
            Admin Sign In
          </h1>
          <p className="text-xs text-muted-text">
            Restricted access for authorized {BRAND.name} administrators.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div className="relative">
            <LuMail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60 pointer-events-none" />
            <input
              id="admin-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              placeholder="Admin Email Address"
              className="w-full pl-9 pr-3 py-2.5 rounded-tl-full rounded-bl-full border border-[var(--color-border)] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>

          <div className="relative">
            <LuLock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60 pointer-events-none" />
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              placeholder="Password"
              className="w-full pl-9 pr-10 py-2.5 rounded-tl-full rounded-bl-full border border-[var(--color-border)] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/60 hover:text-navy cursor-pointer"
            >
              {showPassword ? (
                <LuEye className="w-4 h-4" />
              ) : (
                <LuEyeOff className="w-4 h-4" />
              )}
            </button>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isLoading}
            className="w-full py-2.5 text-sm rounded-tl-full rounded-bl-full font-extrabold hover:shadow active:scale-[0.99]"
          >
            <span>{isLoading ? "Signing In..." : "Sign In"}</span>
            <span>→</span>
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
