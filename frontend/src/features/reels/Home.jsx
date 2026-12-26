import React, { useEffect, useState, useRef, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { ROLES } from "../../constants/roles.constant";
import SearchBar from "../../components/SearchBar";
import {
  useGetFoodsQuery,
  useGetFoodByIdQuery,
  useLikeFoodMutation,
  useSaveFoodMutation,
  useGetCommentsQuery,
  useAddCommentMutation,
  useGetPartnerProfileQuery,
} from "../../store/apiSlice";
import {
  LuHeart,
  LuBookmark,
  LuMessageCircle,
  LuVolume2,
  LuVolumeX,
  LuStore,
  LuX,
  LuSend,
  LuUser,
  LuHouse,
  LuFlame,
  LuMapPin,
  LuPhone,
  LuCompass,
  LuShare2,
  LuUtensils,
  LuNavigation,
  LuCheck,
  LuSearch,
} from "react-icons/lu";

const CATEGORIES = ["All", "Pizza", "Burgers", "Desserts", "Street Food"];

const Home = () => {
  const { role } = useSelector((state) => state.auth);
  const [searchParams] = useSearchParams();
  const requestedReelId = searchParams.get("reel");
  const { data: videos = [], isLoading: loading } = useGetFoodsQuery();
  const isInLoadedFeed = Boolean(
    requestedReelId && videos.some((v) => v._id === requestedReelId)
  );
  const { data: fetchedReel, isError: isRequestedReelError } =
    useGetFoodByIdQuery(requestedReelId, {
      skip: !requestedReelId || isInLoadedFeed,
    });
  const [likeFood] = useLikeFoodMutation();
  const [saveFood] = useSaveFoodMutation();
  const [addComment, { isLoading: isAddingComment }] = useAddCommentMutation();

  const [muted, setMuted] = useState(true);
  const [saved, setSaved] = useState({});
  const [likes, setLikes] = useState({});
  const [commentBox, setCommentBox] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeReelId, setActiveReelId] = useState(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const { data: currentComments = [], isFetching: isLoadingComments } =
    useGetCommentsQuery(commentBox, {
      skip: !commentBox,
    });

  const allVideos = useMemo(() => {
    if (fetchedReel && !videos.some((v) => v._id === fetchedReel._id)) {
      return [fetchedReel, ...videos];
    }
    return videos;
  }, [videos, fetchedReel]);

  // Filter existing reels by category keyword when selected
  const displayedVideos = useMemo(() => {
    if (selectedCategory === "All") return allVideos;
    const keyword = selectedCategory.toLowerCase().replace(/s$/, "");
    return allVideos.filter((v) => {
      const haystack = `${v.name || ""} ${v.description || ""}`.toLowerCase();
      return haystack.includes(keyword);
    });
  }, [allVideos, selectedCategory]);

  // Top 3 trending reels from existing data sorted by likeCount
  const trendingVideos = useMemo(() => {
    return [...allVideos]
      .sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0))
      .slice(0, 3);
  }, [allVideos]);

  // Active reel for the right-side Restaurant Details panel
  const activeReel = useMemo(() => {
    if (!displayedVideos.length) return null;
    return (
      displayedVideos.find((v) => v._id === activeReelId) || displayedVideos[0]
    );
  }, [displayedVideos, activeReelId]);

  const getPartnerId = (fp) => fp?._id || fp;
  const activePartnerId = getPartnerId(activeReel?.foodPartner);

  // Fetch partner details for right panel (endpoint requires Food Lover auth)
  const { data: partnerProfile } = useGetPartnerProfileQuery(activePartnerId, {
    skip: !activePartnerId || role !== ROLES.USER,
  });

  const videoRefs = useRef(new Map());
  const sectionRefs = useRef(new Map());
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

  const setSectionRef = (_id) => (el) => {
    if (!el) {
      sectionRefs.current.delete(_id);
      return;
    }
    sectionRefs.current.set(_id, el);
  };

  useEffect(() => {
    if (!displayedVideos.length) return;
    setActiveReelId((prev) =>
      displayedVideos.some((v) => v._id === prev) ? prev : displayedVideos[0]._id
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          const reelId = video.dataset.reelId;
          if (entry.isIntersecting) {
            video.play().catch(() => { });
            if (reelId) setActiveReelId(reelId);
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
  }, [displayedVideos]);

  const scrollToReel = (reelId) => {
    setSelectedCategory("All");
    setActiveReelId(reelId);
    setTimeout(() => {
      const el = sectionRefs.current.get(reelId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  };

  useEffect(() => {
    if (isRequestedReelError && requestedReelId) {
      toast.error("Reel not available", { id: "reel-not-available" });
    }
  }, [isRequestedReelError, requestedReelId]);

  useEffect(() => {
    if (requestedReelId && allVideos.some((v) => v._id === requestedReelId)) {
      scrollToReel(requestedReelId);
    }
  }, [requestedReelId, allVideos]);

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
      vid.play().catch(() => { });
    } else {
      vid.pause();
    }
  };

  const partnerInitial =
    (
      partnerProfile?.businessName ||
      partnerProfile?.name ||
      activeReel?.foodPartner?.businessName ||
      activeReel?.foodPartner?.name ||
      activeReel?.name
    )
      ?.charAt(0)
      ?.toUpperCase() || "R";

  const handleShare = async (item) => {
    const shareUrl = `${window.location.origin}/food-partner/${getPartnerId(item.foodPartner)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: item.name || "RasaRoute Food Reel",
          text: item.description || "Check out this dish on RasaRoute!",
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Store link copied!");
      }
    } catch {
      // user cancelled share
    }
  };

  return (
    <>
      <div className="relative h-full lg:h-[calc(100dvh-72px)] w-full bg-cream overflow-hidden flex flex-col">
        <div className="w-full max-w-7xl mx-auto flex-1 min-h-0 lg:px-6 lg:grid lg:grid-cols-[260px_340px_290px] lg:justify-center lg:gap-7 lg:items-center">

          {/* ==============================================================
              1. LEFT PANEL – DISCOVER CARD (Desktop 260px, no bottom nav)
          ============================================================== */}
          <aside className="hidden lg:flex flex-col justify-center w-[260px] h-[calc(100dvh-96px)]">
            {/* Discover White Card */}
            <div className="bg-white rounded-tl-4xl rounded-br-4xl p-5 shadow-md max-h-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <div className="space-y-4">
                {/* Discover Heading with Compass Icon */}
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-xs">
                      <LuCompass className="w-4 h-4" />
                    </span>
                    <h1 className="text-xl font-extrabold text-navy tracking-tight">
                      Discover
                    </h1>
                  </div>
                  <p className="mt-2 text-xs text-muted-text leading-relaxed">
                    Watch short food reels and find your next favorite bite.
                  </p>
                </div>

                {/* TODO: enable when category filter is implemented */}
                {/* <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-extrabold text-navy">
                      Categories
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("All")}
                      className="text-[11px] font-bold text-navy/70 hover:text-brand-deep cursor-pointer"
                    >
                      See all →
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3 py-1.5 rounded-tl-full rounded-bl-full text-xs font-bold transition cursor-pointer ${active
                            ? "bg-brand text-white shadow-xs"
                            : "bg-cream-light text-navy/80 hover:bg-cream hover:text-navy"
                            }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div> */}

                {/* Trending Reels with Video Thumbnails */}
                {trendingVideos.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-navy">
                        <LuFlame className="w-3.5 h-3.5 text-brand" />
                        <span>Trending Reels</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedCategory("All")}
                        className="text-[11px] font-bold text-brand-deep hover:underline cursor-pointer"
                      >
                        See all →
                      </button>
                    </div>
                    <div className="space-y-2">
                      {trendingVideos.map((trend) => {
                        const isActive = activeReel?._id === trend._id;
                        return (
                          <button
                            key={trend._id}
                            type="button"
                            onClick={() => scrollToReel(trend._id)}
                            className={`w-full flex items-center gap-2.5 p-1.5 rounded-xl text-left transition cursor-pointer ${isActive
                              ? "bg-cream-light ring-1 ring-brand/35"
                              : "hover:bg-cream-light/70"
                              }`}
                          >
                            <video
                              src={trend.video}
                              muted
                              preload="metadata"
                              className="h-11 w-11 shrink-0 rounded-xl object-cover bg-black"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-navy truncate">
                                {trend.name}
                              </p>
                              <p className="text-[11px] text-muted-text truncate">
                                {trend.description || `${trend.savesCount || 0} saves`}
                              </p>
                            </div>
                            <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-brand-deep pr-1">
                              <LuHeart className="w-3 h-3 fill-brand text-brand" />
                              {trend.likeCount || 0}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* ==============================================================
              2. CENTER PANEL – REEL FEED (Mobile full-screen, Desktop 340px 9:16)
          ============================================================== */}
          <main
            ref={containerRef}
            className="h-full lg:h-[calc(100dvh-96px)] w-full sm:max-w-[340px] mx-auto overflow-y-scroll snap-y snap-mandatory overscroll-y-contain [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-navy">
                <div className="h-9 w-9 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
                <p className="text-sm font-semibold text-muted-text">
                  Loading food reels...
                </p>
              </div>
            ) : displayedVideos.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6">
                <p className="text-lg font-extrabold text-navy">
                  {selectedCategory === "All"
                    ? "No food reels yet"
                    : `No ${selectedCategory} reels found`}
                </p>
                <p className="mt-1 text-sm text-muted-text">
                  {selectedCategory === "All"
                    ? "Check back soon or upload the first dish reel!"
                    : "Try another category or view all reels."}
                </p>
                {selectedCategory !== "All" ? (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className="mt-4 px-5 py-2.5 rounded-tl-full rounded-bl-full  bg-brand hover:bg-brand-hover text-white font-bold text-sm transition cursor-pointer"
                  >
                    Show All Reels
                  </button>
                ) : (
                  <Link
                    to="/create-food"
                    className="mt-4 px-5 py-2.5 rounded-tl-full rounded-bl-full  bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
                  >
                    Upload a Reel
                  </Link>
                )}
              </div>
            ) : (
              <div className="w-full h-full" role="list">
                {displayedVideos.map((item) => (
                  <section
                    key={item._id}
                    ref={setSectionRef(item._id)}
                    className="relative h-full lg:h-[calc(100dvh-96px)] snap-start snap-always flex justify-center items-center"
                    role="listitem"
                  >
                    <div className="relative w-full h-full lg:aspect-[9/16] lg:max-h-full bg-black lg:rounded-2xl overflow-hidden lg:shadow-xl">
                      <video
                        ref={setVideoRef(item._id)}
                        data-reel-id={item._id}
                        onClick={() => togglePlay(item._id)}
                        className="w-full h-full object-cover cursor-pointer"
                        src={item.video}
                        muted={muted}
                        playsInline
                        loop
                        preload="metadata"
                        autoPlay
                      />

                      {/* Top gradient, Mobile Search & Mute toggle */}
                      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/50 to-transparent pointer-events-none" />
                      <button
                        type="button"
                        onClick={() => setMobileSearchOpen(true)}
                        aria-label="Search reels"
                        className="lg:hidden absolute top-3.5 left-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md text-white transition cursor-pointer"
                      >
                        <LuSearch className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMuted((prev) => !prev)}
                        aria-label={muted ? "Unmute video" : "Mute video"}
                        className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md text-white transition cursor-pointer"
                      >
                        {muted ? (
                          <LuVolumeX className="w-4 h-4" />
                        ) : (
                          <LuVolume2 className="w-4 h-4" />
                        )}
                      </button>

                      {/* Bottom gradient scrim */}
                      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/95 via-black/50 to-transparent pointer-events-none" />

                      {/* Right Action Rail (Lucide Icons) */}
                      <div className="absolute right-3 bottom-[calc(7.25rem+env(safe-area-inset-bottom))] lg:bottom-24 flex flex-col items-center gap-3 z-10">
                        <div className="flex flex-col items-center">
                          <button
                            type="button"
                            className="bg-black/55 hover:bg-black/75 backdrop-blur-md rounded-full p-2.5 cursor-pointer transition hover:scale-105 flex justify-center items-center shadow-md"
                            onClick={() => likeVideo(item)}
                            aria-label="Like reel"
                          >
                            <LuHeart
                              className={`w-5 h-5 ${likes[item._id]
                                ? "text-red-500 fill-red-500"
                                : "text-white"
                                }`}
                            />
                          </button>
                          <span className="mt-1 px-2 py-0.5 rounded-full bg-black/45 text-[11px] text-white text-center font-bold">
                            {item.likeCount || 0}
                          </span>
                        </div>

                        <div className="flex flex-col items-center">
                          <button
                            type="button"
                            className="bg-black/55 hover:bg-black/75 backdrop-blur-md rounded-full p-2.5 cursor-pointer transition hover:scale-105 flex justify-center items-center shadow-md"
                            onClick={() => saveVideo(item)}
                            aria-label="Save reel"
                          >
                            <LuBookmark
                              className={`w-5 h-5 ${saved[item._id]
                                ? "text-brand fill-brand"
                                : "text-white"
                                }`}
                            />
                          </button>
                          <span className="mt-1 px-2 py-0.5 rounded-full bg-black/45 text-[11px] text-white text-center font-bold">
                            {item.savesCount || 0}
                          </span>
                        </div>

                        <div className="flex flex-col items-center">
                          <button
                            type="button"
                            className="bg-black/55 hover:bg-black/75 backdrop-blur-md rounded-full p-2.5 cursor-pointer transition hover:scale-105 flex justify-center items-center shadow-md"
                            onClick={() => openCommentBox(item._id)}
                            aria-label="Comments"
                          >
                            <LuMessageCircle className="w-5 h-5 text-white" />
                          </button>
                          <span className="mt-1 px-2 py-0.5 rounded-full bg-black/45 text-[11px] text-white text-center font-bold">
                            {item.commentCount || 0}
                          </span>
                        </div>

                        <div className="flex flex-col items-center">
                          <button
                            type="button"
                            className="bg-black/55 hover:bg-black/75 backdrop-blur-md rounded-full p-2.5 cursor-pointer transition hover:scale-105 flex justify-center items-center shadow-md"
                            onClick={() => handleShare(item)}
                            aria-label="Share reel"
                          >
                            <LuShare2 className="w-5 h-5 text-white" />
                          </button>
                          <span className="mt-1 text-[10px] text-white font-semibold drop-shadow">
                            Share
                          </span>
                        </div>
                      </div>

                      {/* Bottom Info Overlay & Visit Store CTA */}
                      <div className="absolute bottom-14 lg:bottom-5 left-0 right-16 px-4 z-10 text-white">
                        {(item.foodPartner?.businessName || item.foodPartner?.name) && (
                          <p className="text-[11px] font-bold text-white/90 drop-shadow mb-0.5 truncate">
                            {item.foodPartner.businessName || item.foodPartner.name}
                          </p>
                        )}
                        {item.name && (
                          <h2 className="text-base sm:text-lg font-extrabold tracking-tight leading-snug drop-shadow-md mb-1">
                            {item.name}
                          </h2>
                        )}
                        {item.description && (
                          <p className="text-xs sm:text-sm text-white/90 line-clamp-2 drop-shadow mb-3">
                            {item.description}
                          </p>
                        )}
                        <Link
                          className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-hover text-white px-4 py-2 rounded-tl-full rounded-bl-full font-bold text-xs shadow-lg transition active:scale-95"
                          to={"/food-partner/" + getPartnerId(item.foodPartner)}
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
          </main>

          {/* ==============================================================
              3. RIGHT PANEL – RESTAURANT DETAILS (Desktop 280px)
          ============================================================== */}
          <aside className="hidden lg:flex flex-col justify-center w-[290px]">
            {activeReel ? (
              <div className="bg-white rounded-tl-4xl rounded-br-4xl p-5 shadow-md space-y-4">
                {/* Partner Header */}
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 rounded-full bg-navy flex items-center justify-center text-brand shadow-xs">
                    {partnerProfile ? (
                      <LuUtensils className="w-5 h-5" />
                    ) : (
                      <span className="text-base font-extrabold">{partnerInitial}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-base font-extrabold text-navy truncate">
                        {partnerProfile?.businessName ||
                          partnerProfile?.name ||
                          activeReel?.foodPartner?.businessName ||
                          activeReel?.foodPartner?.name ||
                          activeReel.name}
                      </h3>
                      <span className="inline-flex items-center gap-0.5 shrink-0 px-2 py-0.5 rounded-full bg-cream text-brand-deep text-[10px] font-bold">
                        <LuCheck className="w-2.5 h-2.5" />
                        Partner
                      </span>
                    </div>
                    {partnerProfile?.address && (
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-text truncate">
                        <LuMapPin className="w-3 h-3 text-brand-deep shrink-0" />
                        <span className="truncate">{partnerProfile.address}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* 3-Column Cream Stats Bar (Real Reel Metrics) */}
                <div className="rounded-2xl bg-cream-light py-2.5 px-2 grid grid-cols-3 divide-x divide-[var(--color-border)] text-center">
                  <div>
                    <p className="text-xs font-extrabold text-navy">
                      {activeReel.likeCount || 0}
                    </p>
                    <p className="text-[10px] text-muted-text font-medium mt-0.5">
                      Likes
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-navy">
                      {activeReel.savesCount || 0}
                    </p>
                    <p className="text-[10px] text-muted-text font-medium mt-0.5">
                      Saves
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-navy">
                      {activeReel.commentCount || 0}
                    </p>
                    <p className="text-[10px] text-muted-text font-medium mt-0.5">
                      Comments
                    </p>
                  </div>
                </div>

                {/* Featured Dishes Banner Preview */}
                <div>
                  <p className="text-xs font-extrabold text-navy mb-2">
                    Featured Dishes
                  </p>
                  <div className="rounded-2xl overflow-hidden border border-[var(--color-border)] bg-cream-light/50">
                    <div className="relative h-28 bg-black">
                      <video
                        src={activeReel.video}
                        muted
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand text-white text-[10px] font-bold shadow-xs">
                        <LuFlame className="w-2.5 h-2.5" />
                        Popular
                      </span>
                    </div>
                    <div className="px-3 py-2 flex items-center justify-between gap-2 bg-white">
                      <p className="text-xs font-bold text-navy truncate">
                        {activeReel.name}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contact Number if available */}
                {partnerProfile?.contact && (
                  <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-navy/80">
                    <LuPhone className="w-3.5 h-3.5 text-brand-deep shrink-0" />
                    <span>{partnerProfile.contact}</span>
                  </p>
                )}

                {/* Primary Store Actions */}
                <div className="space-y-2">
                  <Link
                    to={"/food-partner/" + getPartnerId(activeReel.foodPartner)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-tl-full rounded-bl-full bg-brand hover:bg-brand-hover text-white font-bold text-xs shadow-sm transition"
                  >
                    <LuStore className="w-3.5 h-3.5" />
                    <span>Visit Store</span>
                  </Link>

                  {partnerProfile?.address && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        partnerProfile.address.includes("(Demo)")
                          ? partnerProfile.address.replace(/\(Demo\)/g, "").trim()
                          : `${partnerProfile.businessName || partnerProfile.name} ${partnerProfile.address}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-tl-full rounded-bl-full bg-white hover:bg-cream-light border border-[var(--color-border)] text-navy font-bold text-xs transition"
                    >
                      <LuNavigation className="w-3.5 h-3.5 text-brand-deep" />
                      <span>Get Directions</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white/85 rounded-3xl p-6 shadow-sm text-center text-xs text-muted-text">
                Select a food reel to view restaurant details.
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Mobile Search Overlay on /reels */}
      {mobileSearchOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/55 backdrop-blur-xs p-4 pt-6 flex flex-col items-center"
          onClick={() => setMobileSearchOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-cream-light rounded-2xl p-3.5 shadow-2xl border border-[#E8DFCE]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-extrabold text-navy">Search Reels</span>
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                aria-label="Close search"
                className="p-1 rounded-full text-navy/70 hover:bg-white cursor-pointer"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>
            <SearchBar mobile onSelectReel={() => setMobileSearchOpen(false)} />
          </div>
        </div>
      )}
      {/* Mobile & Tablet Fixed Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 min-h-11 pb-[env(safe-area-inset-bottom)] pt-1 w-full sm:max-w-[340px] bg-black/70 backdrop-blur-md flex justify-around items-center z-20">
        <Link
          to="/"
          className="text-white p-1.5 rounded-full transition hover:scale-110"
          aria-label="Home"
        >
          <LuHouse className="w-5 h-5" />
        </Link>
        <Link
          to="/saved"
          className="text-white p-1.5 rounded-full transition hover:scale-110"
          aria-label="Saved"
        >
          <LuBookmark className="w-5 h-5" />
        </Link>
        <Link
          to="/profile"
          className="text-white p-1.5 rounded-full transition hover:scale-110"
          aria-label="Profile"
        >
          <LuUser className="w-5 h-5" />
        </Link>
      </div>

      {/* ==============================================================
          COMMENTS BOTTOM SHEET
      ============================================================== */}
      {commentBox && (
        <div
          className="fixed inset-0 z-30 flex items-end justify-center bg-black/45 backdrop-blur-[1px]"
          onClick={() => setCommentBox(null)}
        >
          <div
            className="w-full sm:max-w-[340px] bg-white pt-2.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] px-4 rounded-t-2xl shadow-2xl border-t border-[var(--color-border)]"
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
