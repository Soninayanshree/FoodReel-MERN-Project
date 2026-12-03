import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateFood = () => {
  const [foodName, setFoodName] = useState('');
  const [description, setDescription] = useState('');
  const [video, setVideo] = useState(null);
  const [videoFileName, setVideoFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    setVideo(file);
    setVideoFileName(file ? file.name : '');
  };

  const triggerFileInput = () => {
    document.getElementById('video').click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('name', foodName);
      formData.append('description', description);
      formData.append('video', video);

      const response = await axios.post(
        "http://localhost:3000/api/food",
        formData,
        { withCredentials: true }
      );

      setMessage("Food item added successfully!");
      setFoodName('');
      setDescription('');
      setVideo(null);
      setVideoFileName('');

      console.log(response.data);

      navigate('/');
    } catch (error) {
      setMessage("Failed to upload. Try again!");
      console.error(error);
    }

    setLoading(false);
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
