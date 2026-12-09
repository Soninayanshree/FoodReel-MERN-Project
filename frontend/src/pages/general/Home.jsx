import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  useGetFoodsQuery,
  useLikeFoodMutation,
  useSaveFoodMutation,
  useGetCommentsQuery,
  useAddCommentMutation,
} from "../../store/apiSlice";

import { AiOutlineHeart, AiFillHeart, AiOutlineHome } from "react-icons/ai";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { FaRegComment } from "react-icons/fa";
import { LuVolume2, LuVolumeX, LuStore, LuX, LuSend, LuUser } from "react-icons/lu";

const Home = () => {
  const { data: videos = [], isLoading: loading } = useGetFoodsQuery();
  const [likeFood] = useLikeFoodMutation();
  const [saveFood] = useSaveFoodMutation();
  const [addComment, { isLoading: isAddingComment }] = useAddCommentMutation();

  const [muted, setMuted] = useState(true);
  const [saved, setSaved] = useState({});
  const [likes, setLikes] = useState({});
  const [commentBox, setCommentBox] = useState(null);
  const [commentText, setCommentText] = useState("");

  const { data: currentComments = [], isFetching: isLoadingComments } =
    useGetCommentsQuery(commentBox, {
      skip: !commentBox,
    });

  const videoRefs = useRef(new Map());
  const containerRef = useRef(null);

  useEffect(() => {
    const refs = videoRefs.current;
    return () => {
      refs.forEach((video) => {
        if (video) {
          video.pause();
          video.src = "";
        }
      });
      refs.clear();
    };
  }, []);

  const setVideoRef = (_id) => (el) => {
    if (!el) {
      videoRefs.current.delete(_id);
      return;
    }
    videoRefs.current.set(_id, el);
  };

  useEffect(() => {
    if (!videos.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.7 }
    );

    videoRefs.current.forEach((video) => {
      if (video) observer.observe(video);
    });

    return () => observer.disconnect();
  }, [videos]);

  async function likeVideo(item) {
    try {
      const response = await likeFood(item._id).unwrap();
      setLikes((prev) => ({
        ...prev,
        [item._id]: response.liked,
      }));
    } catch (error) {
      toast.error(
        error?.status === 401
          ? "Please login to like reels"
          : error?.data?.message || "Failed to update like"
      );
    }
  }

  async function saveVideo(item) {
    try {
      const response = await saveFood(item._id).unwrap();
      setSaved((prev) => ({
        ...prev,
        [item._id]: response.saved,
      }));
      toast.success(
        response.saved ? "Saved to your collection" : "Removed from saved"
      );
    } catch (error) {
      toast.error(
        error?.status === 401
          ? "Please login to save reels"
          : error?.data?.message || "Failed to save reel"
      );
    }
  }

  const openCommentBox = (foodId) => {
    setCommentBox(foodId);
  };

  const submitComment = async () => {
    if (!commentText.trim() || !commentBox) return;

    try {
      await addComment({
        foodId: commentBox,
        text: commentText,
      }).unwrap();
      setCommentText("");
      toast.success("Comment posted!");
    } catch (err) {
      toast.error(
        err?.status === 401
          ? "Please login to post a comment"
          : err?.data?.message || "Failed to post comment"
      );
    }
  };

  const togglePlay = (id) => {
    const vid = videoRefs.current.get(id);
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  };

  return (
    <>
      <div
        ref={containerRef}
        className="flex flex-col items-center bg-cream h-[100dvh] overflow-y-scroll snap-y snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-navy">
            <div className="h-9 w-9 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
            <p className="text-sm font-semibold text-muted-text">Loading food reels...</p>
          </div>
        ) : videos.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <p className="text-lg font-extrabold text-navy">No food reels yet</p>
            <p className="mt-1 text-sm text-muted-text">
              Check back soon or upload the first dish reel!
            </p>
            <Link
              to="/create-food"
              className="mt-4 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
            >
              Upload a Reel
            </Link>
          </div>
        ) : (
          <div className="w-full sm:max-w-[340px]" role="list">
            {videos.map((item) => (
              <section
                key={item._id}
                className="relative h-[100dvh] snap-start flex justify-center items-center bg-black"
                role="listitem"
              >
                <video
                  ref={setVideoRef(item._id)}
                  onClick={() => togglePlay(item._id)}
                  className="w-full h-full object-cover cursor-pointer"
                  src={item.video}
                  muted={muted}
                  playsInline
                  loop
                  preload="metadata"
                  autoPlay
                />

                {/* Top gradient & Sound Toggle */}
                <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/50 to-transparent pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setMuted((prev) => !prev)}
                  aria-label={muted ? "Unmute video" : "Mute video"}
                  className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md text-white transition cursor-pointer"
                >
                  {muted ? <LuVolumeX className="w-4 h-4" /> : <LuVolume2 className="w-4 h-4" />}
                </button>

                {/* Bottom gradient scrim */}
                <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

                <div className="absolute bottom-14 left-0 w-full flex flex-col text-white pl-3.5 pr-16">
                  <div className="absolute right-3 bottom-20 flex flex-col items-center gap-2.5 z-10">
                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        className="bg-black/55 backdrop-blur-md rounded-full p-2.5 border border-white/15 cursor-pointer transition hover:scale-105 flex justify-center items-center shadow-md"
                        onClick={() => likeVideo(item)}
                        aria-label="Like reel"
                      >
                        {likes[item._id] ? (
                          <AiFillHeart size={24} color="red" />
                        ) : (
                          <AiOutlineHeart size={24} color="white" />
                        )}
                      </button>
                      <span className="mt-1 px-2 py-0.5 rounded-full bg-black/45 text-[11px] text-white text-center font-bold shadow-sm">
                        {item.likeCount || 0}
                      </span>
                    </div>

                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        className="bg-black/55 backdrop-blur-md rounded-full p-2.5 border border-white/15 cursor-pointer transition hover:scale-105 flex justify-center items-center shadow-md"
                        onClick={() => saveVideo(item)}
                        aria-label="Save reel"
                      >
                        {saved[item._id] ? (
                          <BsBookmarkFill size={21} color="white" />
                        ) : (
                          <BsBookmark size={21} color="white" />
                        )}
                      </button>
                      <span className="mt-1 px-2 py-0.5 rounded-full bg-black/45 text-[11px] text-white text-center font-bold shadow-sm">
                        {item.savesCount || 0}
                      </span>
                    </div>

                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        className="bg-black/55 backdrop-blur-md rounded-full p-2.5 border border-white/15 cursor-pointer transition hover:scale-105 flex justify-center items-center shadow-md"
                        onClick={() => openCommentBox(item._id)}
                        aria-label="Comments"
                      >
                        <FaRegComment size={21} color="white" />
                      </button>
                      <span className="mt-1 px-2 py-0.5 rounded-full bg-black/45 text-[11px] text-white text-center font-bold shadow-sm">
                        {item.commentCount || 0}
                      </span>
                    </div>
                  </div>

                  <div className="z-10">
                    <p className="text-sm sm:text-base mb-2.5 drop-shadow">
                      {item.description}
                    </p>
                    <Link
                      className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-hover text-white px-4 py-2 rounded-full font-bold text-xs transition"
                      to={"/food-partner/" + item.foodPartner}
                    >
                      <LuStore className="w-3.5 h-3.5" />
                      <span>Visit Store</span>
                    </Link>
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="fixed bottom-0 h-11 w-full sm:max-w-[340px] bg-black/70 backdrop-blur-md flex justify-around items-center z-20">
          <Link to="/" className="text-white p-1.5 rounded-full transition hover:scale-110" aria-label="Home">
            <AiOutlineHome size={23} />
          </Link>
          <Link to="/saved" className="text-white p-1.5 rounded-full transition hover:scale-110" aria-label="Saved">
            <BsBookmark size={19} />
          </Link>
          <Link to="/auth" className="text-white p-1.5 rounded-full transition hover:scale-110" aria-label="Profile">
            <LuUser size={21} />
          </Link>
        </div>
      </div>

      {commentBox && (
        <div
          className="fixed inset-0 z-30 flex items-end justify-center bg-black/45 backdrop-blur-[1px]"
          onClick={() => setCommentBox(null)}
        >
          <div
            className="w-full sm:max-w-[340px] bg-white pt-2.5 pb-3.5 px-4 rounded-t-2xl shadow-2xl border-t border-[var(--color-border)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle */}
            <div className="w-10 h-1 rounded-full bg-navy/15 mx-auto mb-2.5" />

            {/* Header */}
            <div className="flex justify-between items-center font-bold text-navy pb-2.5 border-b border-[var(--color-border)]">
              <span className="text-sm">
                Comments{" "}
                <span className="text-xs font-semibold text-muted-text">
                  ({currentComments.length})
                </span>
              </span>
              <button
                type="button"
                aria-label="Close comments"
                onClick={() => setCommentBox(null)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-light text-navy hover:bg-cream cursor-pointer transition"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>

            {/* Comments List */}
            <div className="max-h-60 overflow-y-auto py-2.5 space-y-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {isLoadingComments ? (
                <div className="flex justify-center py-6">
                  <div className="h-5 w-5 rounded-full border-2 border-brand/30 border-t-brand animate-spin" />
                </div>
              ) : currentComments.length === 0 ? (
                <p className="text-xs text-muted-text text-center py-6">
                  No comments yet. Be the first to comment!
                </p>
              ) : (
                currentComments.map((c, index) => {
                  const author = c.user?.fullName || "Foodie";
                  const initial = author.charAt(0).toUpperCase();
                  return (
                    <div
                      key={c._id || index}
                      className="flex items-start gap-2.5"
                    >
                      <div className="h-7 w-7 shrink-0 rounded-full bg-cream border border-brand/25 flex items-center justify-center text-[11px] font-extrabold text-brand-deep">
                        {initial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-bold text-navy truncate">
                            {author}
                          </span>
                          {c.createdAt && (
                            <span className="text-[10px] text-muted-text shrink-0">
                              {new Date(c.createdAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-[13px] text-navy/85 leading-snug break-words mt-0.5">
                          {c.text}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input Bar */}
            <div className="flex items-center gap-2 pt-2.5 border-t border-[var(--color-border)]">
              <input
                type="text"
                placeholder="Add a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitComment();
                }}
                className="flex-1 rounded-full px-3.5 py-2 bg-cream-light/60 border border-[var(--color-border)] outline-none text-xs sm:text-sm text-navy placeholder:text-muted-text/70 focus:bg-white focus:border-brand transition"
              />
              <button
                type="button"
                disabled={!commentText.trim() || isAddingComment}
                onClick={submitComment}
                aria-label="Send comment"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-brand hover:bg-brand-hover text-white cursor-pointer transition shrink-0 disabled:opacity-50"
              >
                <LuSend className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Home;