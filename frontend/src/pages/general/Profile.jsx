import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const Profile = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    axios
      .get(`http://localhost:3000/api/food-partner/${id}`, {
        withCredentials: true,
      })
      .then((response) => {
        setProfile(response.data.foodPartner);
        setVideos(response.data.foodPartner.foodItems);
        console.log(response);
      });
  }, [id]);

  return (
    <div className="max-w-md mx-auto p-4 min-h-[calc(100dvh-72px)]">
      <div className="bg-white border border-[var(--color-border)] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-[70px] h-[70px] rounded-full border-[3px] border-brand bg-cream overflow-hidden shrink-0">
            <img src="" alt="" className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-navy truncate">
              {profile?.name}
            </h3>
            <p className="text-sm text-muted-text truncate">
              {profile?.address}
            </p>
          </div>
        </div>

        <div className="flex justify-around mt-5 pt-4 border-t border-[var(--color-border)] text-center">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-text">
              total meals
            </p>
            <h4 className="text-lg font-extrabold text-navy mt-0.5">43</h4>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-text">
              customer serve
            </p>
            <h4 className="text-lg font-extrabold text-navy mt-0.5">15K</h4>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1 mt-5">
        {videos.map((v) => (
          <div key={v._id || v.id} className="h-[220px] overflow-hidden rounded-lg bg-black">
            <video src={v.video} muted className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Profile;
