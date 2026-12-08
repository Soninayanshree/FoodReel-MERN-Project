import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateFoodMutation } from "../../store/apiSlice";

const CreateFood = () => {
  const [foodName, setFoodName] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState(null);
  const [videoFileName, setVideoFileName] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();
  const [createFood, { isLoading: loading }] = useCreateFoodMutation();

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    setVideo(file);
    setVideoFileName(file ? file.name : "");
  };

  const triggerFileInput = () => {
    document.getElementById("video").click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("name", foodName);
      formData.append("description", description);
      formData.append("video", video);

      await createFood(formData).unwrap();

      setMessage("Food item added successfully!");
      setFoodName("");
      setDescription("");
      setVideo(null);
      setVideoFileName("");

      navigate("/");
    } catch (error) {
      setMessage(error?.data?.message || "Failed to upload. Try again!");
      console.error(error);
    }
  };

  return (
    <div className="min-h-[calc(100dvh-72px)] flex items-center justify-center bg-cream px-4 py-8">
      <div className="w-full max-w-md bg-white p-7 sm:p-8 rounded-2xl border border-[var(--color-border)] shadow-md">
        <h2 className="text-2xl font-extrabold text-navy text-center mb-5">
          Add Food Item
        </h2>

        {message && (
          <p className="mb-4 rounded-xl bg-cream px-4 py-2.5 text-center text-sm font-semibold text-brand-deep">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="video" className="block mb-2 text-sm font-semibold text-navy">
              Upload Video
            </label>
            <div
              onClick={triggerFileInput}
              className="border-2 border-dashed border-brand rounded-xl p-6 text-center cursor-pointer transition hover:bg-cream-light"
            >
              <p className="text-sm font-semibold text-navy">Click to upload video</p>
              {videoFileName && (
                <p className="mt-1.5 text-xs font-medium text-brand-deep break-all">
                  Selected: {videoFileName}
                </p>
              )}
            </div>
            <input
              type="file"
              id="video"
              accept="video/*"
              onChange={handleVideoChange}
              required
              className="hidden"
            />
          </div>

          <div>
            <label htmlFor="foodName" className="block mb-2 text-sm font-semibold text-navy">
              Food Name
            </label>
            <input
              type="text"
              id="foodName"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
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
              rows="4"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-navy font-bold text-sm transition cursor-pointer disabled:opacity-60"
          >
            {loading ? "Uploading..." : "Add Food Item"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateFood;
