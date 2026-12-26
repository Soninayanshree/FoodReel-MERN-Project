import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuSearch, LuX, LuPlay, LuHeart, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useSearchFoodsQuery } from "../store/apiSlice";

const MIN_SEARCH_LENGTH = 2;
const DEBOUNCE_MS = 600;

const SearchBar = ({ mobile = false, onSelectReel }) => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const containerRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const navigate = useNavigate();

  const trimmedQuery = query.trim();
  const isTyping = trimmedQuery !== debouncedQuery;

  // 600ms debounce; each keystroke cancels the previous timer
  useEffect(() => {
    clearTimeout(debounceTimerRef.current);

    if (trimmedQuery.length < MIN_SEARCH_LENGTH) {
      setDebouncedQuery("");
      setPage(1);
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      setDebouncedQuery(trimmedQuery);
      setPage(1);
    }, DEBOUNCE_MS);

    return () => clearTimeout(debounceTimerRef.current);
  }, [trimmedQuery]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const { data, isFetching, isError } = useSearchFoodsQuery(
    { q: debouncedQuery, page, limit: 6 },
    { skip: debouncedQuery.length < MIN_SEARCH_LENGTH }
  );

  const results = data?.foodItems || [];
  const pagination = data?.pagination;
  const showDropdown = open && trimmedQuery.length > 0;

  const handleSelect = (reelId) => {
    setOpen(false);
    onSelectReel?.();
    navigate(`/reels?reel=${reelId}`);
  };

  const handleClear = () => {
    clearTimeout(debounceTimerRef.current);
    setQuery("");
    setDebouncedQuery("");
    setPage(1);
    setOpen(false);
  };

  const handleInputKeyDown = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    clearTimeout(debounceTimerRef.current);
    setOpen(true);
    if (trimmedQuery.length >= MIN_SEARCH_LENGTH) {
      setDebouncedQuery(trimmedQuery);
      setPage(1);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative ${mobile ? "w-full" : "w-full max-w-xs xl:max-w-sm"}`}
    >
      <div className="relative flex items-center">
        <LuSearch className="w-4 h-4 text-navy/60 absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
            setOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Search dishes or kitchens..."
          aria-label="Search food reels"
          className="w-full pl-9 pr-8 py-2 rounded-full border border-[#E8DFCE] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2.5 p-1 rounded-full text-navy/60 hover:text-navy hover:bg-cream transition cursor-pointer"
          >
            <LuX className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-[#E8DFCE] bg-white shadow-xl z-50 overflow-hidden">
          {trimmedQuery.length < MIN_SEARCH_LENGTH ? (
            <p className="py-5 px-4 text-center text-xs font-semibold text-muted-text">
              Type at least {MIN_SEARCH_LENGTH} characters to search...
            </p>
          ) : isTyping || isFetching ? (
            <div className="flex items-center justify-center gap-2 py-6 text-xs font-semibold text-muted-text">
              <span className="h-4 w-4 rounded-full border-2 border-brand/30 border-t-brand animate-spin" />
              <span>Searching reels...</span>
            </div>
          ) : isError ? (
            <p className="py-5 px-4 text-center text-xs font-semibold text-red-600">
              Could not load search results.
            </p>
          ) : results.length === 0 ? (
            <p className="py-5 px-4 text-center text-xs font-semibold text-muted-text">
              No reels found for &ldquo;{debouncedQuery}&rdquo;.
            </p>
          ) : (
            <>
              <ul className="max-h-72 overflow-y-auto divide-y divide-[#F3ECE0]">
                {results.map((item) => (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item._id)}
                      className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-cream-light transition cursor-pointer"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cream text-brand-deep">
                        <LuPlay className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-navy truncate">
                          {item.name}
                        </p>
                        {(item.foodPartner?.businessName || item.foodPartner?.name || item.description) && (
                          <p className="text-[11px] text-muted-text truncate">
                            {item.foodPartner?.businessName || item.foodPartner?.name || item.description}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy/70 shrink-0">
                        <LuHeart className="w-3 h-3 text-brand" />
                        {item.likeCount || 0}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between px-3 py-2 border-t border-[#E8DFCE] bg-cream-light text-[11px] font-semibold text-navy">
                  <button
                    type="button"
                    disabled={!pagination.hasPrevPage}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md hover:bg-white disabled:opacity-40 cursor-pointer disabled:cursor-default"
                  >
                    <LuChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <span>
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={!pagination.hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md hover:bg-white disabled:opacity-40 cursor-pointer disabled:cursor-default"
                  >
                    Next <LuChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
