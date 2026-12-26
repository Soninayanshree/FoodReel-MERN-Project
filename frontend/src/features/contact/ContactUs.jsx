import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  LuArrowRight,
  LuCheck,
  LuFacebook,
  LuInstagram,
  LuMail,
  LuMessageSquare,
  LuSend,
  LuStore,
  LuUser,
  LuUtensils,
  LuYoutube,
} from "react-icons/lu";
import { FaXTwitter } from "react-icons/fa6";
import { BRAND } from "../../config/brand";
import { useSubmitContactEnquiryMutation } from "../../store/apiSlice";

const SUBJECT_OPTIONS = [
  "General Enquiry",
  "Partnership",
  "Feedback",
  "Other",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SOCIAL_LINKS = [
  { icon: LuInstagram, label: "Instagram", url: "https://instagram.com" },
  { icon: LuYoutube, label: "YouTube", url: "https://youtube.com" },
  { icon: LuFacebook, label: "Facebook", url: "https://facebook.com" },
  { icon: FaXTwitter, label: "X", url: "https://x.com" },
];

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "General Enquiry",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitContactEnquiry, { isLoading }] = useSubmitContactEnquiryMutation();

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = "Please enter your name.";
    } else if (formData.name.trim().length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    }

    if (!formData.email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!SUBJECT_OPTIONS.includes(formData.subject)) {
      nextErrors.subject = "Please choose a valid subject.";
    }

    if (!formData.message.trim()) {
      nextErrors.message = "Please enter your message.";
    } else if (formData.message.trim().length < 10) {
      nextErrors.message = "Message should be at least 10 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    try {
      const response = await submitContactEnquiry({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject,
        message: formData.message.trim(),
      }).unwrap();

      toast.success(
        response?.message || "Thank you for reaching out! We'll get back to you soon."
      );
      setFormData({
        name: "",
        email: "",
        subject: "General Enquiry",
        message: "",
      });
      setErrors({});
    } catch (error) {
      toast.error(
        error?.data?.message || "Could not send your enquiry. Please try again."
      );
    }
  };

  return (
    <div className="bg-white text-navy font-sans">
      {/* 1. HERO SECTION */}
      <section className="relative bg-cream-light pt-10 pb-14 md:pt-14 md:pb-16 border-b border-[var(--color-border)] overflow-hidden">
        <div className="absolute right-0 top-0 w-[340px] h-[340px] bg-brand/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-tl-full rounded-bl-full  bg-cream border border-brand/30 shadow-xs">
              <LuMessageSquare className="w-3.5 h-3.5 text-brand-deep" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-navy">
                CONTACT {BRAND.name}
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] text-navy leading-[1.06]">
              Let&apos;s Talk{" "}
              <span className="text-brand">Food!</span>
            </h1>

            <p className="mt-4 text-base sm:text-lg text-muted-text leading-relaxed font-medium">
              Have a question about discovering dishes, sharing feedback, or listing
              your restaurant on {BRAND.name}? Send us a note and we&apos;ll be
              happy to connect.
            </p>
          </div>
        </div>
      </section>

      {/* 2. FORM + CONTACT INFO & PARTNERSHIP CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-start">
          {/* Contact Form Card */}
          <div className="bg-white rounded-tl-4xl  border border-[var(--color-border)] p-6 sm:p-8 shadow-sm">
            <div className="mb-6 pb-4 border-b border-[var(--color-border)]">
              <p className="text-xs font-extrabold uppercase tracking-wider text-brand-deep mb-1">
                Send an Enquiry
              </p>
              <h2 className="text-2xl font-extrabold text-navy">
                We&apos;d love to hear from you
              </h2>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block mb-1.5 text-xs font-bold text-navy"
                  >
                    Your Name <span className="text-brand-deep">*</span>
                  </label>
                  <div className="relative">
                    <LuUser className="w-4 h-4 text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="contact-name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange("name")}
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(errors.name)}
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm text-navy placeholder:text-muted-text/70 outline-none transition focus:ring-2 ${errors.name
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : "border-[var(--color-border)] focus:border-brand focus:ring-brand/20"
                        }`}
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block mb-1.5 text-xs font-bold text-navy"
                  >
                    Email Address <span className="text-brand-deep">*</span>
                  </label>
                  <div className="relative">
                    <LuMail className="w-4 h-4 text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="contact-email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange("email")}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm text-navy placeholder:text-muted-text/70 outline-none transition focus:ring-2 ${errors.email
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : "border-[var(--color-border)] focus:border-brand focus:ring-brand/20"
                        }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label
                  htmlFor="contact-subject"
                  className="block mb-1.5 text-xs font-bold text-navy"
                >
                  Subject <span className="text-brand-deep">*</span>
                </label>
                <select
                  id="contact-subject"
                  value={formData.subject}
                  onChange={handleChange("subject")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy font-medium outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                >
                  {SUBJECT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.subject && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.subject}
                  </p>
                )}
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block mb-1.5 text-xs font-bold text-navy"
                >
                  Message <span className="text-brand-deep">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows="5"
                  value={formData.message}
                  onChange={handleChange("message")}
                  placeholder="Tell us what's on your mind..."
                  aria-invalid={Boolean(errors.message)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-navy placeholder:text-muted-text/70 outline-none transition resize-none focus:ring-2 ${errors.message
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-[var(--color-border)] focus:border-brand focus:ring-brand/20"
                    }`}
                />
                {errors.message && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-tl-full rounded-bl-full  bg-brand hover:bg-brand-hover text-white font-bold text-sm shadow-sm transition active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <LuSend className="w-4 h-4" />
                <span>{isLoading ? "Sending Enquiry..." : "Send Message"}</span>
              </button>
            </form>
          </div>

          {/* Right Column: Contact Information + Restaurant Partnership CTA */}
          <div className="space-y-6">
            {/* Platform Info Card */}
            <div className="rounded-tl-4xl bg-cream-light border border-[var(--color-border)] p-6 sm:p-7 space-y-5">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-brand-deep mb-1">
                  Platform Info
                </p>
                <h3 className="text-xl font-extrabold text-navy">
                  {BRAND.name} · {BRAND.tagline}
                </h3>
                <p className="mt-2 text-sm text-muted-text leading-relaxed">
                  {BRAND.description}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-[var(--color-border)] text-sm">
                <div className="flex items-start gap-3">
                  <span className="h-8 w-8 rounded-xl bg-white border border-[var(--color-border)] text-brand-deep flex items-center justify-center shrink-0">
                    <LuUtensils className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-bold text-navy">For Food Lovers</p>
                    <p className="text-xs text-muted-text">
                      Questions about reels, saved dishes, or feedback on the app.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="h-8 w-8 rounded-xl bg-white border border-[var(--color-border)] text-brand-deep flex items-center justify-center shrink-0">
                    <LuStore className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-bold text-navy">For Food Partners</p>
                    <p className="text-xs text-muted-text">
                      Help with onboarding your restaurant, uploading reels, or managing your profile.
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Channels */}
              <div className="pt-4 border-t border-[var(--color-border)]">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-text mb-3">
                  Follow {BRAND.name}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {SOCIAL_LINKS.map(({ icon: Icon, label, url }) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[var(--color-border)] text-navy hover:bg-brand hover:text-white hover:border-brand transition-colors"
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Dedicated Restaurant Partnership CTA */}
            <div className="rounded-tl-4xl bg-[#18183E] text-white p-6 sm:p-7 shadow-md border border-white/10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-brand text-[11px] font-bold uppercase tracking-wider mb-3">
                <LuStore className="w-3.5 h-3.5" />
                Restaurant Partnership
              </span>

              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                Want to showcase your kitchen on {BRAND.name}?
              </h3>

              <p className="mt-2 text-xs sm:text-sm text-gray-300 leading-relaxed">
                Upload short food reels, reach hungry locals nearby, and bring
                diners directly to your restaurant with zero commission.
              </p>

              <ul className="mt-4 space-y-2 text-xs font-semibold text-gray-200">
                {/* <li className="flex items-center gap-2">
                  <LuCheck className="w-4 h-4 text-brand shrink-0" />
                  <span>0% commission &amp; no middleman</span>
                </li> */}
                <li className="flex items-center gap-2">
                  <LuCheck className="w-4 h-4 text-brand shrink-0" />
                  <span>Dedicated partner studio to manage reels</span>
                </li>
              </ul>

              <div className="mt-6">
                <Link
                  to="/food-partner/register"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-tl-full rounded-bl-full  bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm shadow-sm transition active:scale-95"
                >
                  <span>Partner with Us</span>
                  <LuArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactUs;
