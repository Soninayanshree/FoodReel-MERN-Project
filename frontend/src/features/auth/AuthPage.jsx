import React, { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  FiPlay,
  FiHeart,
  FiUsers,
} from "react-icons/fi";
import {
  LuMail,
  LuLock,
  LuUser,
  LuPhone,
  LuMapPin,
  LuEye,
  LuEyeOff,
  LuX,
  LuShield,
  LuStore,
} from "react-icons/lu";
import {
  useUserLoginMutation,
  useUserRegisterMutation,
  usePartnerLoginMutation,
  usePartnerRegisterMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
} from "../../store/apiSlice";
import { setAuth } from "../../store/authSlice";
import { BRAND } from "../../config/brand";
import { ROLES } from "../../constants/roles.constant";
import Logo from "../../components/common/Logo";
import Button from "../../components/common/Button";

const ROLE_META = {
  user: {
    title: "Food Lover",
    subtitle: "Explore & Enjoy",
  },
  partner: {
    title: "Food Partner",
    subtitle: "Share Your Food",
  },
};

const REEL_PREVIEW_IMG =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80";
const FOOD_BOWL_IMG =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80";

const AuthPage = ({ initialMode = "login", initialRole = "user" }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const paramMode = searchParams.get("mode");
  const paramRole = searchParams.get("role");

  const [mode, setMode] = useState(
    paramMode === "register" || paramMode === "login" ? paramMode : initialMode
  );
  const [role, setRole] = useState(
    paramRole === "partner" || paramRole === "user" ? paramRole : initialRole
  );

  // Form fields
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pendingVerification, setPendingVerification] = useState(null);
  const [otp, setOtp] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const [userLogin, { isLoading: isUserLoggingIn }] = useUserLoginMutation();
  const [userRegister, { isLoading: isUserRegistering }] = useUserRegisterMutation();
  const [partnerLogin, { isLoading: isPartnerLoggingIn }] = usePartnerLoginMutation();
  const [partnerRegister, { isLoading: isPartnerRegistering }] = usePartnerRegisterMutation();
  const [verifyEmail, { isLoading: isVerifyingOtp }] = useVerifyEmailMutation();
  const [resendVerification, { isLoading: isResendingOtp }] = useResendVerificationMutation();

  const loading =
    isUserLoggingIn ||
    isUserRegistering ||
    isPartnerLoggingIn ||
    isPartnerRegistering ||
    isVerifyingOtp;

  useEffect(() => {
    setMode(
      paramMode === "register" || paramMode === "login" ? paramMode : initialMode
    );
    setRole(
      paramRole === "partner" || paramRole === "user" ? paramRole : initialRole
    );
    setPendingVerification(null);
    setOtp("");
    setResendCooldown(0);
    setError("");
  }, [initialMode, initialRole, paramMode, paramRole]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timerId = setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timerId);
  }, [resendCooldown]);

  const isRegister = mode === "register";
  const isPartner = role === "partner";

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setPendingVerification(null);
    setOtp("");
    setResendCooldown(0);
    setError("");
  };

  const switchRole = (nextRole) => {
    setRole(nextRole);
    setError("");
  };

  const handleRegistrationOtpResponse = (res, targetEmail, targetRole) => {
    setPendingVerification({
      email: res?.email || targetEmail,
      role: targetRole,
      devOtp: res?.devOtp || "",
    });
    setOtp("");
    setResendCooldown(res?.emailSent === false ? 0 : 60);

    if (res?.emailSent === false) {
      toast.warning(
        res?.message || "Could not send OTP email. Please try resending."
      );
    } else {
      toast.success(
        res?.message || "OTP sent to your email. Please verify to complete registration."
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isRegister && isPartner) {
      const trimmedBiz = businessName.trim();
      if (trimmedBiz.length < 2 || trimmedBiz.length > 60) {
        const msg = "Restaurant / Cafe Name must be between 2 and 60 characters.";
        setError(msg);
        toast.error(msg);
        return;
      }
      if (isRegister && isPartner && !/^[6-9]\d{9}$/.test(contact.trim())) {
        const msg = "Enter a valid 10-digit Indian mobile number starting with 6-9.";
        setError(msg);
        toast.error(msg);
        return;
      }

      try {
        if (!isRegister && !isPartner) {
          const res = await userLogin({
            email: email.trim(),
            password,
          }).unwrap();
          dispatch(
            setAuth({
              role: res?.user?.role || ROLES.USER,
              user: res?.user || null,
            })
          );
          toast.success("Welcome back!");
          navigate("/");
        } else if (!isRegister && isPartner) {
          const res = await partnerLogin({
            email: email.trim(),
            password,
          }).unwrap();
          dispatch(
            setAuth({
              role: res?.foodPartner?.role || ROLES.FOOD_PARTNER,
              user: res?.foodPartner || null,
            })
          );
          toast.success("Welcome back, Partner!");
          navigate("/dashboard", { replace: true });
        } else if (isRegister && !isPartner) {
          const targetEmail = email.trim().toLowerCase();
          const res = await userRegister({
            fullName: name.trim(),
            email: targetEmail,
            password,
          }).unwrap();
          handleRegistrationOtpResponse(res, targetEmail, "user");
        } else {
          const targetEmail = email.trim().toLowerCase();
          const res = await partnerRegister({
            name: name.trim(),
            businessName: businessName.trim(),
            email: targetEmail,
            contact: contact.trim(),
            address: address.trim(),
            password,
          }).unwrap();
          handleRegistrationOtpResponse(res, targetEmail, "partner");
        }
      } catch (err) {
        const errMsg =
          err?.data?.message ||
          "Something went wrong. Please check your details and try again.";
        setError(errMsg);
        toast.error(errMsg);
      }
    };

    const handleVerifyOtp = async (e) => {
      e.preventDefault();
      if (!pendingVerification || isVerifyingOtp) return;
      setError("");

      const trimmedOtp = otp.trim();
      if (!/^\d{6}$/.test(trimmedOtp)) {
        const msg = "Please enter a valid 6-digit OTP.";
        setError(msg);
        toast.error(msg);
        return;
      }

      try {
        const res = await verifyEmail({
          email: pendingVerification.email,
          otp: trimmedOtp,
          role: pendingVerification.role,
        }).unwrap();

        const verifiedEmail = pendingVerification.email;
        const verifiedRole = pendingVerification.role;
        setPendingVerification(null);
        setOtp("");
        setResendCooldown(0);
        setPassword("");
        setEmail(verifiedEmail);
        setRole(verifiedRole);
        setMode("login");
        toast.success(res?.message || "Email verified! Please log in to continue.");
      } catch (err) {
        const errMsg =
          err?.data?.message || "Invalid or expired OTP. Please try again.";
        setError(errMsg);
        toast.error(errMsg);
      }
    };

    const handleResendOtp = async () => {
      if (!pendingVerification || resendCooldown > 0 || isResendingOtp) return;
      setError("");

      try {
        const res = await resendVerification({
          email: pendingVerification.email,
          role: pendingVerification.role,
        }).unwrap();

        setPendingVerification((prev) =>
          prev
            ? {
              ...prev,
              devOtp: res?.devOtp || "",
            }
            : prev
        );
        setResendCooldown(res?.emailSent === false ? 0 : 60);

        if (res?.emailSent === false) {
          toast.warning(
            res?.message || "Could not send OTP email. Please try again."
          );
        } else {
          toast.success(res?.message || "A new OTP has been sent to your email.");
        }
      } catch (err) {
        const errMsg =
          err?.data?.message || "Could not resend OTP right now. Please try again.";
        setError(errMsg);
        toast.error(errMsg);
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-cream px-3 py-4 sm:px-4 sm:py-6">
        <div className="w-full max-w-4xl bg-white rounded-tl-4xl rounded-br-4xl  overflow-hidden shadow-xl border border-[var(--color-border)] grid md:grid-cols-[0.92fr_1.08fr]">

          {/* ============================================================
            LEFT PANEL: Compact Cream Showcase
        ============================================================ */}
          <div className="hidden md:flex flex-col justify-between bg-cream-light p-6 lg:p-7 relative overflow-hidden border-r border-[var(--color-border)]">
            {/* Soft decorative shapes */}
            <div className="absolute -right-12 -top-12 w-36 h-36 rounded-full bg-brand/20 pointer-events-none" />
            <div className="absolute -left-14 -bottom-16 w-52 h-52 rounded-full bg-brand pointer-events-none" />

            {/* Top Content */}
            <div className="relative z-10">
              <Link to="/" className="inline-block">
                <Logo size="md" />
              </Link>

              <h1 className="mt-4 text-2xl lg:text-[26px] font-extrabold leading-tight tracking-tight text-navy">
                Let your food do <br />
                the <span className="text-brand">advertising.</span>
              </h1>

              <p className="mt-2 text-xs text-navy/75 max-w-xs leading-relaxed font-medium">
                Discover amazing food reels from your favorite restaurants and food creators.
              </p>

              {/* 3 Compact Feature Pills */}
              <ul className="mt-3.5 space-y-2">
                <li className="flex items-center gap-2.5 text-xs font-semibold text-navy bg-white/80 px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] w-fit">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white text-[10px]">
                    <FiPlay className="w-2.5 h-2.5 fill-current" />
                  </span>
                  <span>Watch short food reels</span>
                </li>
                <li className="flex items-center gap-2.5 text-xs font-semibold text-navy bg-white/80 px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] w-fit">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white text-[10px]">
                    <FiHeart className="w-2.5 h-2.5 fill-current" />
                  </span>
                  <span>Like &amp; save your favorites</span>
                </li>
                <li className="flex items-center gap-2.5 text-xs font-semibold text-navy bg-white/80 px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] w-fit">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white text-[10px]">
                    <FiUsers className="w-2.5 h-2.5" />
                  </span>
                  <span>Join the food community</span>
                </li>
              </ul>
            </div>

            {/* Bottom Compact Showcase: Phone Mockup + Food Bowl */}
            <div className="relative z-10 mt-4 flex items-end justify-between gap-2">
              <div className="relative w-[134px] rounded-[1.4rem] bg-navy p-1.5 shadow-xl transform -rotate-[6deg]">
                <div className="relative aspect-[9/13] overflow-hidden rounded-[1.1rem] bg-black">
                  <img
                    src={REEL_PREVIEW_IMG}
                    alt="Food reel preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35" />

                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between text-white">
                    <span className="text-[8px] font-extrabold">{BRAND.name}</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-white/25 text-[7px] font-bold">
                      Follow
                    </span>
                  </div>

                  <div className="absolute right-1.5 bottom-3 flex flex-col items-center gap-1.5 text-white text-[8px] font-bold">
                    <span>❤️ 12.5K</span>
                    <span>💬 842</span>
                    <span>🔖 1.2K</span>
                  </div>
                </div>
              </div>

              <div className="w-24 h-24 rounded-full overflow-hidden shadow-lg ring-4 ring-white/85 shrink-0">
                <img
                  src={FOOD_BOWL_IMG}
                  alt="Fresh food bowl"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* ============================================================
            RIGHT PANEL: Compact White Form Card
        ============================================================ */}
          <form
            onSubmit={pendingVerification ? handleVerifyOtp : handleSubmit}
            autoComplete="off"
            className="relative p-6 sm:p-8 flex flex-col justify-center bg-white"
          >
            {/* Close button */}
            <Link
              to="/"
              aria-label="Close and return home"
              className="absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded-full bg-cream-light text-navy hover:bg-cream transition-colors"
            >
              <LuX className="w-4 h-4" />
            </Link>

            {pendingVerification ? (
              <div className="w-full max-w-[380px] mx-auto flex flex-col gap-4">
                <div className="text-center space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cream text-brand-deep text-[11px] font-bold">
                    <LuMail className="w-3 h-3" />
                    <span>{ROLE_META[pendingVerification.role]?.title} Verification</span>
                  </span>
                  <h2 className="text-xl font-extrabold text-navy tracking-tight pt-1">
                    Verify Your Email
                  </h2>
                  <p className="text-xs text-muted-text leading-relaxed">
                    Enter the 6-digit OTP sent to{" "}
                    <span className="font-bold text-navy break-all">
                      {pendingVerification.email}
                    </span>
                    . It expires in 5 minutes.
                  </p>
                </div>

                {pendingVerification.devOtp && (
                  <div className="rounded-xl bg-cream-light border border-[var(--color-border)] px-3 py-2 text-center text-xs text-navy">
                    Dev OTP:{" "}
                    <span className="font-extrabold tracking-widest text-brand-deep">
                      {pendingVerification.devOtp}
                    </span>
                  </div>
                )}

                {error && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                <div className="relative">
                  <LuShield className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60 pointer-events-none" />
                  <input
                    id="auth-otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    required
                    placeholder="Enter 6-digit OTP"
                    className="w-full pl-9 pr-3 py-2.5 rounded-tl-full rounded-bl-full border border-[var(--color-border)] bg-white text-sm font-bold tracking-[0.25em] text-navy placeholder:tracking-normal placeholder:font-normal placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isVerifyingOtp || otp.trim().length !== 6}
                  className="w-full py-2.5 text-sm rounded-tl-full rounded-bl-full font-extrabold hover:shadow active:scale-[0.99]"
                >
                  <span>{isVerifyingOtp ? "Verifying OTP..." : "Verify OTP"}</span>
                  <span>→</span>
                </Button>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={resendCooldown > 0 || isResendingOtp}
                    onClick={handleResendOtp}
                    className="flex-1 rounded-tl-full rounded-bl-full"
                  >
                    {isResendingOtp
                      ? "Sending..."
                      : resendCooldown > 0
                        ? `Resend in ${resendCooldown}s`
                        : "Resend OTP"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingVerification(null);
                      setOtp("");
                      setResendCooldown(0);
                      setError("");
                    }}
                    className="text-xs font-bold text-brand-deep hover:underline cursor-pointer px-2 py-1"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full max-w-[380px] mx-auto flex flex-col gap-4">
                {/* Centered Logo + Welcome Heading + Sanskrit Tagline */}
                <div className="text-center space-y-1.5">
                  {/* <img
                src={RasaRouteLogo}
                alt={BRAND.name}
                className="h-9 w-auto object-contain mx-auto"
              /> */}
                  <h2 className="text-xl font-extrabold text-navy tracking-tight pt-1">
                    Welcome to {BRAND.name}
                  </h2>
                  <p className="text-xs font-bold text-brand-deep tracking-wide">
                    स्वादस्य मार्गः
                  </p>
                  <p className="text-xs text-muted-text">
                    {isRegister
                      ? "Create your account to explore delicious food reels!"
                      : "Sign in to explore delicious food reels!"}
                  </p>
                </div>

                {/* Top Mode Tabs: Login | Register */}
                <div
                  className="grid grid-cols-2 border-b border-[var(--color-border)]"
                  role="tablist"
                  aria-label="Authentication mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!isRegister}
                    onClick={() => switchMode("login")}
                    className={`pb-2 text-sm font-bold border-b-2 transition-colors cursor-pointer ${!isRegister
                      ? "text-brand-deep border-brand"
                      : "text-navy/60 border-transparent hover:text-navy"
                      }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isRegister}
                    onClick={() => switchMode("register")}
                    className={`pb-2 text-sm font-bold border-b-2 transition-colors cursor-pointer ${isRegister
                      ? "text-brand-deep border-brand"
                      : "text-navy/60 border-transparent hover:text-navy"
                      }`}
                  >
                    Register
                  </button>
                </div>

                {/* Role Selector Cards */}
                <div
                  className="grid grid-cols-2 gap-2.5"
                  role="radiogroup"
                  aria-label="Select account role"
                >
                  {(["user", "partner"]).map((r) => {
                    const selected = role === r;
                    const info = ROLE_META[r];
                    return (
                      <button
                        key={r}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => switchRole(r)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-tl-full rounded-bl-full  border text-left transition-all cursor-pointer ${selected
                          ? "border-brand bg-cream/65 shadow-2xs ring-1 ring-brand/30"
                          : "border-[var(--color-border)] bg-white hover:bg-cream-light"
                          }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${selected
                            ? "bg-brand/15 text-brand"
                            : "bg-navy/5 text-navy"
                            }`}
                        >
                          {r === "user" ? (
                            <LuUser className="w-3.5 h-3.5" />
                          ) : (
                            <LuStore className="w-3.5 h-3.5" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-navy truncate">
                            {info.title}
                          </p>
                          <p className="text-[10px] text-muted-text truncate">
                            {info.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Inline Error */}
                {error && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                {/* Dynamic Icon-Prefixed Fields */}
                <div className="space-y-3">
                  {(isRegister || isPartner) && (
                    <div className="relative">
                      <LuUser className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60 pointer-events-none" />
                      <input
                        id="auth-name"
                        name="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required={isRegister}
                        placeholder={
                          isPartner ? "Restaurant / Owner Name" : "Full Name"
                        }
                        className="w-full pl-9 pr-20 py-2 rounded-tl-full rounded-bl-full  border border-[var(--color-border)] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                      />
                      {!isRegister && isPartner && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-text pointer-events-none">
                          (Optional)
                        </span>
                      )}
                    </div>
                  )}

                  {isRegister && isPartner && (
                    <div className="relative">
                      <LuStore className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60 pointer-events-none" />
                      <input
                        id="auth-business-name"
                        name="businessName"
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        required
                        minLength={2}
                        maxLength={60}
                        placeholder="Restaurant / Cafe Name"
                        className="w-full pl-9 pr-4 py-2 rounded-tl-full rounded-bl-full border border-[var(--color-border)] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                      />
                    </div>
                  )}

                  <div className="relative">
                    <LuMail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60 pointer-events-none" />
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                      placeholder="Email Address"
                      className="w-full pl-9 pr-3 py-2 rounded-tl-full rounded-bl-full  border border-[var(--color-border)] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                    />
                  </div>

                  {isRegister && isPartner && (
                    <>
                      <div className="relative">
                        <LuPhone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60 pointer-events-none" />
                        <input
                          id="auth-contact"
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={contact}
                          onChange={(e) =>
                            setContact(e.target.value.replace(/\D/g, "").slice(0, 10))
                          }
                          required
                          placeholder="10-digit mobile number"
                          className="w-full pl-9 pr-24 py-2 rounded-tl-full rounded-bl-full  border border-[var(--color-border)] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-text pointer-events-none">
                          (For Food Partner)
                        </span>
                      </div>

                      <div className="relative">
                        <LuMapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60 pointer-events-none" />
                        <input
                          id="auth-address"
                          name="address"
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          required
                          placeholder="Restaurant Address"
                          className="w-full pl-9 pr-24 py-2 rounded-tl-full rounded-bl-full  border border-[var(--color-border)] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-text pointer-events-none">
                          (For Food Partner)
                        </span>
                      </div>
                    </>
                  )}

                  <div className="relative">
                    <LuLock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60 pointer-events-none" />
                    <input
                      id="auth-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={isRegister ? "new-password" : "current-password"}
                      required
                      placeholder="Password"
                      className="w-full pl-9 pr-10 py-2 rounded-tl-full rounded-bl-full  border border-[var(--color-border)] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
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
                </div>

                {/* Login-only helper row */}
                {!isRegister && (
                  <div className="flex items-center justify-between text-xs text-muted-text">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none text-navy/80">
                      <input
                        type="checkbox"
                        className="h-3.5 w-3.5 rounded border-[var(--color-border)] accent-[var(--color-brand)]"
                      />
                      <span>Keep me signed in</span>
                    </label>
                    <span className="text-[11px] font-medium text-brand-deep">
                      {isPartner ? "Partner Portal" : "Foodie Account"}
                    </span>
                  </div>
                )}

                {/* Submit Pill CTA */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-tl-full rounded-bl-full  bg-brand hover:bg-brand-hover text-white font-extrabold text-sm transition shadow-sm hover:shadow active:scale-[0.99] disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>
                    {loading
                      ? isRegister
                        ? "Creating Account..."
                        : "Signing In..."
                      : isRegister
                        ? "Create Account"
                        : "Login"}
                  </span>
                  <span>→</span>
                </button>

                {/* Bottom Helper + Trust Badge */}
                <div className="text-center space-y-1.5">
                  <p className="text-xs text-navy/80">
                    {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
                    <button
                      type="button"
                      onClick={() => switchMode(isRegister ? "login" : "register")}
                      className="font-bold text-brand-deep hover:underline cursor-pointer"
                    >
                      {isRegister ? "Login" : "Register"}
                    </button>
                  </p>
                  <p className="text-[11px] text-muted-text flex items-center justify-center gap-1.5">
                    <LuShield className="w-3.5 h-3.5 text-navy/60" />
                    <span>Your data is safe with us</span>
                  </p>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  };
}
export default AuthPage;
