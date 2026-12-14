import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { LuLogOut, LuX } from "react-icons/lu";

const LogoutConfirmModal = ({
  isOpen,
  isLoading = false,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isLoading) {
        onCancel?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-navy/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      onClick={() => {
        if (!isLoading) onCancel?.();
      }}
    >
      <div
        className="w-full max-w-sm bg-white rounded-2xl border border-[var(--color-border)] shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="h-11 w-11 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
            <LuLogOut className="w-5 h-5" />
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-muted-text hover:text-navy hover:bg-cream-light transition cursor-pointer disabled:opacity-50"
          >
            <LuX className="w-4 h-4" />
          </button>
        </div>

        <h2
          id="logout-modal-title"
          className="text-lg font-extrabold text-navy"
        >
          Confirm Logout
        </h2>
        <p className="mt-1.5 text-sm text-muted-text leading-relaxed">
          Are you sure you want to log out of your RasaRoute account?
        </p>

        <div className="mt-6 flex items-center gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 rounded-full border border-[var(--color-border)] bg-cream-light hover:bg-cream text-navy font-bold text-xs sm:text-sm transition cursor-pointer disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="flex-1 py-2.5 px-4 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-xs transition cursor-pointer disabled:opacity-60"
          >
            {isLoading ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default LogoutConfirmModal;
