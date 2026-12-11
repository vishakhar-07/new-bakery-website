
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cachedGet, getCachedData } from "../../utils/storeCache";

function BlogPreview() {
  const [blogs, setBlogs] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const toPreview = (data) =>
      Array.isArray(data)
        ? data
            .filter((blog) => blog.isPublished)
            .sort(
              (a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
            )
            .slice(0, 4)
        : [];

    const cached = getCachedData("/blogs");
    if (Array.isArray(cached)) {
      setBlogs(toPreview(cached));
    }

    const fetchBlogs = async () => {
      try {
        const data = await cachedGet("/blogs");
        if (cancelled) return;
        setBlogs(toPreview(data));
        setActiveIndex(0);
      } catch (err) {
        console.error("Blogs fetch error:", err);
      }
    };

    fetchBlogs();
    return () => {
      cancelled = true;
    };
  }, []);

  const blogsPerSlide = 2;
  const totalSlides = Math.ceil(blogs.length / blogsPerSlide);

  const visibleBlogs = blogs.slice(
    activeIndex * blogsPerSlide,
    activeIndex * blogsPerSlide + blogsPerSlide
  );

  if (blogs.length === 0) return null;

  return (
    <section className="bg-white py-16 md:py-24 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">

        {/* Heading */}
        <div className="text-center mb-12 md:mb-16">
          <p className="text-[#914719] uppercase tracking-[4px] text-sm font-semibold mb-3">
            Sweet Oven Journal
          </p>

          <h2 className="font-heading text-4xl md:text-6xl font-bold tracking-wide">
            <span className="text-[#914719]">OUR</span>{" "}
            <span className="text-black">BLOGS</span>
          </h2>

          <p className="text-stone-600 mt-4 max-w-xl mx-auto">
            Discover baking stories, cake ideas and sweet inspiration
            from Sweet Oven Bakery.
          </p>
        </div>

        {/* Blog Cards */}
        <div
          key={activeIndex}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-6 animate-fade-in"
        >
          {visibleBlogs.map((blog) => (
            <article
              key={blog._id}
              className="group flex flex-col bg-[#fffaf6] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
            >
              {/* Blog Image */}
              <Link
                to={`/blog/${blog.slug || blog._id}`}
                aria-label={`Read ${blog.title}`}
                className="block w-full h-[260px] sm:h-[350px] md:h-[320px] lg:h-[380px] overflow-hidden"
              >
                {blog.coverImage ? (
                  <img
                    src={blog.coverImage}
                    alt={blog.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-[#f8eee5] flex items-center justify-center text-7xl">
                    🍰
                  </div>
                )}
              </Link>

              {/* Blog Content */}
              <div className="p-6 md:p-7 flex flex-col flex-grow">
                <p className="text-xs uppercase tracking-widest text-[#914719] font-semibold">
                  {blog.author || "Sweet Oven"}
                </p>

                <h3 className="font-heading text-xl md:text-2xl font-bold text-stone-900 mt-3 line-clamp-2">
                  {blog.title}
                </h3>

                <p className="text-sm md:text-base text-stone-600 leading-7 mt-3 line-clamp-3">
                  {blog.excerpt ||
                    "Discover more sweet stories and baking inspiration from Sweet Oven Bakery."}
                </p>

                <Link
                  to={`/blog/${blog.slug || blog._id}`}
                  className="mt-5 inline-flex items-center justify-center self-start min-w-[160px] bg-[#914719] text-white px-7 py-3 rounded-xl text-sm md:text-base font-semibold hover:bg-[#713719] hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                >
                  Read More →
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Carousel Dots */}
        {totalSlides > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            {Array.from({ length: totalSlides }).map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show blog slide ${index + 1}`}
                aria-current={activeIndex === index ? "true" : undefined}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeIndex === index
                    ? "w-3 bg-[#914719]"
                    : "w-2 bg-[#c9a58e] hover:bg-[#914719]"
                }`}
              />
            ))}
          </div>
        )}

        {/* More Blogs Button */}
        <div className="text-center mt-10">
          <Link
            to="/blog"
            className="inline-block border border-[#914719] text-[#914719] px-8 py-3 rounded-full font-semibold hover:bg-[#914719] hover:text-white transition-all duration-300"
          >
            More Blogs →
          </Link>
        </div>

      </div>
    </section>
  );
}

export default BlogPreview;
