import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LuCloudUpload,
  LuTrash2,
  LuRotateCw,
  LuVideo,
  LuClapperboard,
} from "react-icons/lu";
import { useCreateFoodMutation } from "../../store/apiSlice";

const MAX_FILE_SIZE_MB = 20;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const MAX_DURATION_SEC = 30;
const MAX_SHORTER_SIDE_PX = 1080;
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

const CreateFood = ({ embedded = false, onSuccess }) => {
  const [foodName, setFoodName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("published");
  const [video, setVideo] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [message, setMessage] = useState("");

  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const [createFood, { isLoading: loading }] = useCreateFoodMutation();

  // Clean up object URL on change/unmount
  useEffect(() => {
    if (!video) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(video);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [video]);

  // Smooth upload progress indicator while mutation is in-flight
  useEffect(() => {
    if (!loading) {
      setUploadProgress(0);
      return;
    }
    setUploadProgress(12);
    const interval = setInterval(() => {
      setUploadProgress((prev) => (prev < 90 ? prev + 8 : prev));
    }, 350);
    return () => clearInterval(interval);
  }, [loading]);

  const validateAndSetVideo = (file) => {
    if (!file) return;
    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      const msg = "Only MP4, WebM, and MOV videos are allowed.";
      setMessage(msg);
      toast.error(msg);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      const msg = `Video size must be under ${MAX_FILE_SIZE_MB} MB.`;
      setMessage(msg);
      toast.error(msg);
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    const probeVideo = document.createElement("video");
    probeVideo.preload = "metadata";

    probeVideo.onloadedmetadata = () => {
      URL.revokeObjectURL(tempUrl);
      const duration = probeVideo.duration;
      const shorterSide = Math.min(probeVideo.videoWidth, probeVideo.videoHeight);

      if (!Number.isFinite(duration) || duration > MAX_DURATION_SEC) {
        const msg = `Video duration must be ${MAX_DURATION_SEC} seconds or less.`;
        setMessage(msg);
        toast.error(msg);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      if (shorterSide > MAX_SHORTER_SIDE_PX) {
        const msg = `Video resolution shorter side must be ${MAX_SHORTER_SIDE_PX}px or less.`;
        setMessage(msg);
        toast.error(msg);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      setMessage("");
      setVideo(file);
    };

    probeVideo.onerror = () => {
      URL.revokeObjectURL(tempUrl);
      const msg = "Could not read video metadata. Please choose a valid MP4, WebM, or MOV file.";
      setMessage(msg);
      toast.error(msg);
      if (fileInputRef.current) fileInputRef.current.value = "";
    };

    probeVideo.src = tempUrl;
  };

  const handleVideoChange = (e) => {
    validateAndSetVideo(e.target.files?.[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndSetVideo(e.dataTransfer.files?.[0]);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveVideo = () => {
    setVideo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!video) {
      const msg = "Please upload a food reel video.";
      setMessage(msg);
      toast.error(msg);
      return;
    }
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("name", foodName);
      formData.append("description", description);
      formData.append("status", status);
      formData.append("video", video);

      await createFood(formData).unwrap();
      setUploadProgress(100);

      toast.success(status === "draft" ? "Reel saved as draft!" : "Food reel published!");
      setMessage("Food item added successfully!");
      setFoodName("");
      setDescription("");
      setStatus("published");
      handleRemoveVideo();

      if (embedded) {
        onSuccess?.();
      } else {
        navigate("/my-reels");
      }
    } catch (error) {
      const errMsg = error?.data?.message || "Failed to upload. Try again!";
      setMessage(errMsg);
      toast.error(errMsg);
      console.error(error);
    }
  };

  const formCard = (
    <div className="w-full bg-white p-6 sm:p-8 border border-[#E8DFCE] shadow-[0_4px_20px_rgba(38,38,90,0.04)]">
      {embedded && (
        <div className="mb-6 pb-5 border-b border-[var(--color-border)]">
          <p className="text-xs font-extrabold uppercase tracking-wider text-brand-deep mb-1.5">
            Make Every Bite a Story.
          </p>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-brand-deep border border-brand/20">
              <LuClapperboard className="w-5 h-5" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
              Create Your Food Reel
            </h2>
          </div>
          <p className="mt-2 text-xs sm:text-sm text-muted-text max-w-2xl">
            Share your delicious creations and help food lovers discover your restaurant.
          </p>
        </div>
      )}

      {message && (
        <p className="mb-5 rounded-xl bg-cream px-4 py-2.5 text-center text-sm font-semibold text-brand-deep">
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Left Column: Food Name, Description & Publish Reel Button */}
        <div className="space-y-4">
          <div>
            <label htmlFor="foodName" className="block mb-2 text-sm font-semibold text-navy">
              Food Name
            </label>
            <input
              type="text"
              id="foodName"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder="e.g. Smoked Paneer Tikka"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy placeholder:text-muted-text/70 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>

          <div>
            <label htmlFor="description" className="block mb-2 text-sm font-semibold text-navy">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the flavors, ingredients, or price..."
              rows="4"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy placeholder:text-muted-text/70 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 resize-none"
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-semibold text-navy">
              Visibility Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "published", label: "Published" },
                { value: "featured", label: "Featured" },
                { value: "draft", label: "Draft" },
              ].map((opt) => {
                const active = status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${active
                      ? "bg-navy text-white border-navy shadow-xs"
                      : "bg-cream-light text-navy border-[var(--color-border)] hover:border-brand"
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-tl-full rounded-bl-full bg-brand hover:bg-brand-hover text-white font-bold text-sm shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            {loading ? "Uploading..." : status === "draft" ? "Save as Draft" : "Publish Reel"}
          </button>
        </div>

        {/* Right Column: Video Upload Area & Preview */}
        <div>
          <label htmlFor="video" className="block mb-2 text-sm font-semibold text-navy">
            Upload Food Reel
          </label>

          {!video ? (
            <div
              onClick={triggerFileInput}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center cursor-pointer transition-all min-h-[252px] flex flex-col items-center justify-center ${isDragging
                ? "border-brand bg-cream/80 scale-[1.01]"
                : "border-[var(--color-border)] bg-cream-light/60 hover:border-brand hover:bg-cream-light"
                }`}
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-cream border border-brand/25 text-brand-deep">
                <LuCloudUpload className="w-6 h-6" />
              </div>

              <p className="text-sm font-bold text-navy">
                Drag &amp; drop your video here
              </p>
              <p className="mt-0.5 text-xs text-muted-text">
                or browse files from your device
              </p>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerFileInput();
                }}
                className="mt-3.5 inline-flex items-center gap-1.5 rounded-tl-full rounded-bl-full bg-brand hover:bg-brand-hover text-white px-5 py-2 text-xs font-bold shadow-xs transition cursor-pointer"
              >
                Choose Video
              </button>

              <p className="mt-2.5 text-[11px] font-medium text-muted-text">
                MP4, MOV, WebM · Max {MAX_FILE_SIZE_MB} MB · ≤ {MAX_DURATION_SEC}s · ≤ {MAX_SHORTER_SIDE_PX}p
              </p>
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden border border-[var(--color-border)] bg-cream-light">
              <div className="relative bg-black">
                <video
                  src={previewUrl}
                  controls
                  playsInline
                  className="w-full max-h-56 object-contain mx-auto"
                />
              </div>

              <div className="p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cream text-brand-deep">
                      <LuVideo className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-navy truncate">
                        {video.name}
                      </p>
                      <p className="text-[11px] text-muted-text">
                        {(video.size / (1024 * 1024)).toFixed(1)} MB
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={triggerFileInput}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-white hover:bg-cream px-2.5 py-1.5 text-[11px] font-bold text-navy transition cursor-pointer disabled:opacity-50"
                    >
                      <LuRotateCw className="w-3 h-3" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleRemoveVideo}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white hover:bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-600 transition cursor-pointer disabled:opacity-50"
                    >
                      <LuTrash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                {loading && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-navy">
                      <span>Uploading reel...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-cream overflow-hidden">
                      <div
                        className="h-full bg-brand transition-all duration-300 rounded-full"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            id="video"
            accept="video/*"
            onChange={handleVideoChange}
            className="hidden"
          />
        </div>
      </form>
    </div>
  );

  if (embedded) {
    return formCard;
  }

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-gradient-to-b from-[#FDF8EE] via-[#FBF1DC]/45 to-[#FDF8EE] py-6 sm:py-8">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Page Header aligned with PartnerDashboard & MyReels */}
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-brand-deep mb-1 flex items-center gap-1.5">
            <LuClapperboard className="w-3.5 h-3.5" />
            <span>Make Every Bite a Story.</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
            Create Your Food Reel
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-text max-w-2xl">
            Share your delicious creations and help food lovers discover your restaurant.
          </p>
        </div>

        {formCard}
      </div>
    </div>
  );
};

export default CreateFood;
