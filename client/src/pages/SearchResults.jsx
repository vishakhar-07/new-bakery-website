import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api";
import ProductCard from "../components/ProductCard";

function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "newest";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!q.trim()) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    api
      .get("/products", { params: { q, sort } })
      .then((res) => setProducts(res.data))
      .catch(() => setError("Could not search right now. Please try again."))
      .finally(() => setLoading(false));
  }, [q, sort]);

  const handleSort = (value) => {
    setSearchParams({ q, sort: value });
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[3px] uppercase text-[#A1846B] mb-2">
            Search
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-[#35251E]">
            {q ? `Results for "${q}"` : "Search our bakery"}
          </h1>
          {!loading && q && (
            <p className="text-sm text-[#806A58] mt-2">
              {products.length} product{products.length !== 1 && "s"} found
            </p>
          )}
        </div>

        {products.length > 1 && (
          <select
            value={sort}
            onChange={(e) => handleSort(e.target.value)}
            className="border border-[#E8DED3] bg-white rounded-xl px-4 py-2.5 text-sm outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        )}
      </div>

      {loading && <p className="mt-10 text-[#806A58]">Searching...</p>}
      {error && <p className="mt-10 text-red-700">{error}</p>}

      {!loading && !error && !q && (
        <p className="mt-10 text-gray-500">
          Type something in the search bar above to find cakes, pastries and
          chocolates.
        </p>
      )}

      {!loading && !error && q && products.length === 0 && (
        <div className="mt-12 text-center bg-white border border-[#E8DED3] rounded-2xl p-10">
          <p className="text-5xl mb-4">🍰</p>
          <h2 className="text-xl font-bold text-[#35251E]">
            No products found for "{q}"
          </h2>
          <p className="text-gray-500 mt-2">
            Try a different word, or browse our categories.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <Link to="/cakes" className="bg-[#5A4A3E] text-white px-5 py-2.5 rounded-full text-sm font-semibold">
              Cakes
            </Link>
            <Link to="/pastry" className="bg-[#5A4A3E] text-white px-5 py-2.5 rounded-full text-sm font-semibold">
              Pastry
            </Link>
            <Link to="/chocolates" className="bg-[#5A4A3E] text-white px-5 py-2.5 rounded-full text-sm font-semibold">
              Chocolates
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-6 mt-10 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default SearchResults;