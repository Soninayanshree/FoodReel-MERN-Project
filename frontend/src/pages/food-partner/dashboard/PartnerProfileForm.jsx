import React from "react";
import {
  LuCamera,
  LuExternalLink,
  LuMail,
  LuMapPin,
  LuPhone,
  LuStore,
} from "react-icons/lu";

const PartnerProfileForm = ({
  partnerName,
  partnerInitial,
  profileForm,
  profileImagePreview,
  isUpdatingProfile,
  onFormChange,
  onImageChange,
  onSubmit,
  onViewPublicProfile,
}) => {
  return (
    <div className="max-w-3xl bg-white rounded-xl border border-slate-200/80 p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-100">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand-deep mb-0.5">
            Business Settings
          </p>
          <h2 className="text-xl font-extrabold text-navy">My Profile</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Update your business details and profile image.
          </p>
        </div>

        <button
          type="button"
          onClick={onViewPublicProfile}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-navy text-xs font-bold transition cursor-pointer"
        >
          <span>View Public Profile</span>
          <LuExternalLink className="w-3.5 h-3.5 text-brand-deep" />
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        {/* Profile Image Picker */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative h-16 w-16 rounded-full border-2 border-brand bg-slate-100 flex items-center justify-center overflow-hidden shrink-0">
            {profileImagePreview ? (
              <img
                src={profileImagePreview}
                alt={partnerName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xl font-extrabold text-brand-deep">
                {partnerInitial}
              </span>
            )}
          </div>

          <div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-navy text-xs font-bold cursor-pointer transition">
              <LuCamera className="w-3.5 h-3.5 text-brand-deep" />
              <span>Change Profile Image</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onImageChange}
                className="hidden"
              />
            </label>
            <p className="mt-1 text-[11px] text-slate-500">
              JPG, PNG, or WebP up to 5 MB.
            </p>
          </div>
        </div>

        {/* Business Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1.5 text-xs font-bold text-navy">
              Business Name
            </label>
            <div className="relative">
              <LuStore className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => onFormChange("name", e.target.value)}
                placeholder="Business name"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-bold text-navy">
              Email Address
            </label>
            <div className="relative">
              <LuMail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={profileForm.email}
                readOnly
                disabled
                placeholder="Email address"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-bold text-navy">
              Contact Number
            </label>
            <div className="relative">
              <LuPhone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={profileForm.contact}
                onChange={(e) => onFormChange("contact", e.target.value)}
                placeholder="Phone number"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-bold text-navy">
              Address / Location
            </label>
            <div className="relative">
              <LuMapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={profileForm.address}
                onChange={(e) => onFormChange("address", e.target.value)}
                placeholder="Business address"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>
          </div>
        </div>

        <div className="pt-1 flex justify-end">
          <button
            type="submit"
            disabled={isUpdatingProfile}
            className="px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm shadow-xs transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isUpdatingProfile ? "Saving..." : "Save Profile Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PartnerProfileForm;
