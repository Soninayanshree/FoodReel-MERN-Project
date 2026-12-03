import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

import { AiOutlineHeart, AiFillHeart, AiOutlineHome } from "react-icons/ai";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { FaRegComment } from "react-icons/fa";

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [saved, setSaved] = useState([]);
  const [likes, setLikes] = useState({});
  // const [counts, setCounts] = useState({});
  const [commentBox, setCommentBox] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [allComments, setAllComments] = useState({});

  const videoRefs = useRef(new Map());
  const containerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const videos = videoRefs.current;

    api.get("/food")
      .then((response) => {
        if (isMounted) {
          const items = response.data.foodItems || response.data;
          setVideos(items);
        }
      })
      .catch((err) => console.error("Fetch error:", err));

    return () => {
      isMounted = false;

      videos.forEach((video) => {
        if (video) {
          video.pause();
          video.src = "";
        }
      });

      videos.clear();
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
            video.play().catch(() => { });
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
    const response = await api.post(
      "/food/like",
      { foodId: item._id },
      );

    const isLiked = response.data.liked;

    setLikes((prev) => ({
      //icon update
      ...prev,
      [item._id]: isLiked,
    }));

    setVideos(
      (
        prev //state count update
      ) =>
        prev.map((v) =>
          v._id === item._id
            ? { ...v, likeCount: isLiked ? v.likeCount + 1 : v.likeCount - 1 }
            : v
        )
    );
  }

  async function saveVideo(item) {
    try {
      const response = await api.post(
        "/food/save",
        { foodId: item._id },
      );

      const isSaved = response.data.saved;

      setSaved((prev) => ({
        ...prev,
        [item._id]: isSaved,
      }));

      setVideos((prev) =>
        prev.map((v) =>
          v._id === item._id
            ? {
              ...v,
              savesCount: isSaved ? v.savesCount + 1 : v.savesCount - 1,
            }
            : v
        )
      );
    } catch (error) {
      console.log("Save error:", error);
    }
  }

  const openCommentBox = async (foodId) => {
    setCommentBox(foodId);

    try {
      const response = await api.get(
        `/comments/${foodId}`,
      );

      setAllComments((prev) => ({
        ...prev,
        [foodId]: response.data.comments,
      }));
    } catch (err) {
      console.log("Error loading comments:", err);
    }
  };

  const submitComment = async () => {
    if (!commentText.trim()) return;

    try {
      await api.post(
        "/comment",
        {
          foodId: commentBox,
          text: commentText,
        },
      );

      setAllComments((prev) => ({
        ...prev,
        [commentBox]: [
          ...(prev[commentBox] || []),
          { text: commentText, createdAt: new Date() },
        ],
      }));

      setCommentText("");
    } catch (err) {
      console.log("Comment error:", err);
    }
  };

  return (
    <>
      <div
        ref={containerRef}
        className="flex flex-col items-center bg-cream h-[calc(100dvh-72px)] overflow-y-scroll snap-y snap-mandatory"
      >
        <div className="w-full max-w-[340px]" role="list">
          {videos.map((item) => (
            <section
              key={item._id}
              className="relative h-[calc(100dvh-72px)] snap-start flex justify-center items-center bg-black"
              role="listitem"
            >
              <video
                ref={setVideoRef(item._id)}
                className="w-full h-full object-cover"
                src={item.video}
                muted
                playsInline
                loop
                preload="metadata"
                autoPlay
              />

              <div className="absolute bottom-12 left-0 w-full flex flex-col text-white pl-3.5 pr-16">
                <div className="absolute right-3.5 bottom-0 flex flex-col items-center gap-5 z-10">
                  <div className="flex flex-col items-center">
                    <button
                      className="bg-black/45 backdrop-blur-md rounded-full p-3 border-none cursor-pointer transition hover:scale-105 flex justify-center items-center"
                      onClick={() => likeVideo(item)}
                    >
                      {likes[item._id] ? (
                        <AiFillHeart size={28} color="red" />
                      ) : (
                        <AiOutlineHeart size={28} color="white" />
                      )}
                    </button>
                    <span className="text-sm text-white mt-1 text-center font-medium">
                      {item.likeCount || 0}
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    <button
                      className="bg-black/45 backdrop-blur-md rounded-full p-3 border-none cursor-pointer transition hover:scale-105 flex justify-center items-center"
                      onClick={() => saveVideo(item)}
                    >
                      {saved[item._id] ? (
                        <BsBookmarkFill size={25} color="white" />
                      ) : (
                        <BsBookmark size={25} color="white" />
                      )}
                    </button>
                    <span className="text-sm text-white mt-1 text-center font-medium">
                      {item.savesCount || 0}
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    <button
                      className="bg-black/45 backdrop-blur-md rounded-full p-3 border-none cursor-pointer transition hover:scale-105 flex justify-center items-center"
                      onClick={() => openCommentBox(item._id)}
                    >
                      <FaRegComment size={25} color="white" />
                    </button>
                    <span className="text-sm text-white mt-1 text-center font-medium">
                      {item.commentCount || 0}
                    </span>
                  </div>
                </div>

                <div className="z-10">
                  <p className="text-sm sm:text-base mb-2.5 drop-shadow">
                    {item.description}
                  </p>
                  <Link
                    className="inline-block bg-brand hover:bg-brand-hover text-navy px-4 py-2 rounded-full font-bold text-xs transition"
                    to={"/food-partner/" + item.foodPartner}
                  >
                    Visit Store
                  </Link>
                </div>
              </div>
            </section>
          ))}
        </div>

        <div className="fixed bottom-0 h-10 w-full max-w-[340px] bg-black/65 backdrop-blur-md flex justify-around items-center z-20">
          <Link to="/" className="text-white p-1.5 rounded-full transition hover:scale-110">
            <AiOutlineHome size={24} />
          </Link>
          <Link to="/" className="text-white p-1.5 rounded-full transition hover:scale-110">
            <BsBookmark size={20} />
          </Link>
        </div>
      </div>

      {commentBox && (
        <div className="fixed bottom-0 left-0 w-full bg-white p-4 rounded-t-2xl shadow-2xl z-30 border-t border-[var(--color-border)]">
          <div className="flex justify-between items-center font-bold text-navy mb-3">
            <span>Comments</span>
            <span
              className="text-lg cursor-pointer"
              onClick={() => setCommentBox(null)}
            >
              ✖
            </span>
          </div>

          <div className="max-h-48 overflow-y-auto flex flex-col gap-2 mb-3">
            {(allComments[commentBox] || []).map((c, index) => (
              <div className="px-3 py-2 rounded-lg bg-cream-light" key={index}>
                <span className="text-xs font-bold text-navy">User</span>
                <div className="text-sm text-muted-text mt-0.5">{c.text}</div>
              </div>
            ))}
          </div>

          <div>
            <textarea
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full h-20 rounded-xl p-2.5 border border-[var(--color-border)] resize-none outline-none text-sm text-navy focus:border-brand"
            />
            <button
              onClick={submitComment}
              className="w-full bg-brand hover:bg-brand-hover text-navy py-2.5 rounded-xl mt-2.5 font-bold cursor-pointer transition"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Home;