import React from "react";
import { useParams } from "react-router-dom";
import { useGetPartnerProfileQuery } from "../../store/apiSlice";

const Profile = () => {
  const { id } = useParams();
  const { data: profile, isLoading } = useGetPartnerProfileQuery(id, {
    skip: !id,
  });

  const videos = profile?.foodItems || [];

  return (
    <div className="max-w-md mx-auto p-4 min-h-[calc(100dvh-72px)]">
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
        </div>
      ) : (
        <>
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
                <h4 className="text-lg font-extrabold text-navy mt-0.5">
                  {videos.length || 43}
                </h4>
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
              <div
                key={v._id || v.id}
                className="h-[220px] overflow-hidden rounded-lg bg-black"
              >
                <video
                  src={v.video}
                  muted
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Profile;
