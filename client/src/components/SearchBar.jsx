
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api";

function SearchBar({
  onSearch,
  className = "w-full md:w-64 lg:w-72",
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  // Live search with debounce
  useEffect(() => {
    const text = query.trim();

    if (text.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const res = await api.get("/products", {
          params: {
            q: text,
            sort: "newest",
          },
        });

        if (active) {
          setSuggestions(
            Array.isArray(res.data) ? res.data.slice(0, 5) : []
          );
        }
      } catch (error) {
        if (active) setSuggestions([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const text = query.trim();
    if (!text) return;

    setShowSuggestions(false);
    navigate(`/search?q=${encodeURIComponent(text)}`);

    if (onSearch) onSearch();
  };

  const handleSelect = (product) => {
    setQuery(product.name);
    setShowSuggestions(false);

    navigate(`/search?q=${encodeURIComponent(product.name)}`);

    if (onSearch) onSearch();
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative ${className}`}
      role="search"
    >
      {/* Search Input */}
      <div className="relative group">

        {/* Modern Search Icon */}
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#98745B] pointer-events-none transition-colors group-focus-within:text-[#704C35]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
        </span>

        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Search cakes, pastry..."
          aria-label="Search products"
          autoComplete="off"
          className="w-full rounded-full border border-[#E9DED2] bg-white/95 pl-12 pr-11 py-3 text-sm text-[#35251E] placeholder:text-[#A99A8B] shadow-sm transition-all duration-300 outline-none hover:border-[#CDB9A5] focus:border-[#98745B] focus:ring-4 focus:ring-[#98745B]/10 focus:shadow-md"
        />

        {/* Clear Button */}
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A99A8B] hover:text-[#A34F3E] transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-[#E9DED2] overflow-hidden z-[100]">

          {/* Loading */}
          {loading && (
            <div className="flex items-center gap-3 px-4 py-4 text-sm text-[#806A58]">
              <span className="w-4 h-4 border-2 border-[#CDB9A5] border-t-[#806A58] rounded-full animate-spin" />
              Searching products...
            </div>
          )}

          {/* Product Suggestions */}
          {!loading && suggestions.length > 0 && (
            <>
              <div className="px-4 pt-4 pb-2">
                <p className="text-[10px] font-bold tracking-[2px] uppercase text-[#A1846B]">
                  Suggested Products
                </p>
              </div>

              <div>
                {suggestions.map((product) => {
                  const hasDiscount =
                    product.discountPrice != null &&
                    Number(product.discountPrice) > 0 &&
                    Number(product.discountPrice) < Number(product.price);

                  const displayPrice = hasDiscount
                    ? product.discountPrice
                    : product.price;

                  return (
                    <button
                      key={product._id}
                      type="button"
                      onClick={() => handleSelect(product)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#FBF7F2] transition-colors border-b border-[#F3ECE5] last:border-0"
                    >
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#FBF0E5] flex items-center justify-center text-xl shrink-0">
                          🍰
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#35251E] truncate">
                          {product.name}
                        </p>

                        <p className="text-xs text-[#98745B] mt-1">
                          ₹{Number(displayPrice || 0).toLocaleString("en-IN")}
                          {hasDiscount && (
                            <span className="line-through text-[#B8A99A] ml-2">
                              ₹{Number(product.price).toLocaleString("en-IN")}
                            </span>
                          )}
                        </p>
                      </div>

                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-[#A1846B] shrink-0"
                      >
                        <path d="M7 17 17 7M7 7h10v10" />
                      </svg>
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="w-full px-4 py-3 text-xs font-semibold tracking-wide text-[#806A58] bg-[#FBF7F2] hover:bg-[#F4EBE1] transition-colors"
              >
                VIEW ALL RESULTS FOR "{query.trim().toUpperCase()}" →
              </button>
            </>
          )}

          {/* No Results */}
          {!loading && suggestions.length === 0 && (
            <div className="px-4 py-5 text-center">
              <span className="text-2xl">🔎</span>
              <p className="text-sm font-medium text-[#35251E] mt-2">
                No products found
              </p>
              <p className="text-xs text-[#A1846B] mt-1">
                Try searching with another keyword.
              </p>
            </div>
          )}
        </div>
      )}
    </form>
  );
}

export default SearchBar;
