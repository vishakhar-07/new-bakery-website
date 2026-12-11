
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cachedGet, getCachedData } from "../utils/storeCache";
import Seo from "../components/Seo";
import { absoluteUrl } from "../config/site";

function formatPublishedBlogs(data) {
  return Array.isArray(data)
    ? data
        .filter((blog) => blog.isPublished)
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        )
    : [];
}

function Blog() {
  const [blogs, setBlogs] = useState(() =>
    formatPublishedBlogs(getCachedData("/blogs"))
  );
  const [loading, setLoading] = useState(
    () => !Array.isArray(getCachedData("/blogs"))
  );
  const [error, setError] = useState("");
  const [visibleCount, setVisibleCount] = useState(6);

  const BLOGS_PER_LOAD = 6;

  useEffect(() => {
    let cancelled = false;

    cachedGet("/blogs")
      .then((data) => {
        if (!cancelled) {
          setBlogs(formatPublishedBlogs(data));
        }
      })
      .catch((err) => {
        console.error("Blog fetch error:", err);
        if (!cancelled && !Array.isArray(getCachedData("/blogs"))) {
          setError("Unable to load blogs. Please try again later.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleBlogs = blogs.slice(0, visibleCount);
  const hasMoreBlogs = visibleCount < blogs.length;

  const handleMoreBlogs = () => {
    setVisibleCount((prev) => prev + BLOGS_PER_LOAD);
  };

  return (
    <div className="bg-cream min-h-screen text-choco">
      <Seo
        title="Blog - Cake Ideas, Baking Stories & Celebration Tips"
        description="Read baking stories, cake ideas, celebration tips and sweet inspiration from Sweet Oven Bakery in Indore."
        path="/blog"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "Sweet Oven Journal",
            url: absoluteUrl("/blog"),
            blogPost: blogs.slice(0, 20).map((blog) => ({
              "@type": "BlogPosting",
              headline: blog.title,
              url: absoluteUrl(`/blog/${blog.slug || blog._id}`),
              datePublished: blog.createdAt,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: absoluteUrl("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Blog",
                item: absoluteUrl("/blog"),
              },
            ],
          },
        ]}
      />

      {/* Hero Section */}
      <section className="bg-[#FBEEE2] px-6 py-20 text-center">
        <p className="text-brand uppercase tracking-[3px] text-sm font-semibold">
          Sweet Oven Journal
        </p>

        <h1 className="font-heading text-4xl md:text-6xl font-bold mt-4">
          Stories & Sweet Moments
        </h1>

        <p className="max-w-2xl mx-auto text-stone-600 mt-6 leading-7">
          Discover baking stories, delicious inspiration, celebration
          ideas and everything that makes life a little sweeter.
        </p>
      </section>

      {/* Blog Listing */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="mb-10">
          <p className="text-brand uppercase tracking-widest text-sm font-semibold">
            From Our Bakery
          </p>

          <h2 className="font-heading text-3xl font-bold mt-2">
            Latest Stories
          </h2>
        </div>

        {loading && (
          <p className="text-center py-16 text-stone-600">
            Loading blogs...
          </p>
        )}

        {!loading && error && (
          <p className="text-center py-16 text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && blogs.length === 0 && (
          <div className="text-center py-16 bg-[#FBEEE2] rounded-2xl">
            <p className="text-5xl">🧁</p>

            <h3 className="font-heading text-2xl font-bold mt-4">
              No stories yet!
            </h3>

            <p className="text-stone-600 mt-2">
              Our sweet stories are coming soon. Stay tuned!
            </p>
          </div>
        )}

        {!loading && !error && blogs.length > 0 && (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {visibleBlogs.map((blog) => (
                <article
                  key={blog._id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition duration-300"
                >
                  {/* Cover Image */}
                  <div className="h-56 bg-[#F5E2D1] overflow-hidden">
                    {blog.coverImage ? (
                      <img
                        src={blog.coverImage}
                        alt={blog.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="w-full h-full object-cover hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-6xl">🍰</span>
                      </div>
                    )}
                  </div>

                  {/* Blog Content */}
                  <div className="p-6">
                    <p className="text-xs text-brand font-semibold uppercase tracking-wider">
                      {blog.author || "Sweet Oven"}
                    </p>

                    <h3 className="font-heading text-xl font-bold mt-3 line-clamp-2">
                      {blog.title}
                    </h3>

                    <p className="text-stone-600 text-sm leading-6 mt-3 line-clamp-3">
                      {blog.excerpt ||
                        "Discover more sweet stories from Sweet Oven."}
                    </p>

                    <Link
                      to={`/blog/${blog.slug || blog._id}`}
                      className="inline-block mt-5 text-brand font-semibold text-sm hover:underline"
                    >
                      Read More →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* More Blogs Button */}
            {hasMoreBlogs && (
              <div className="text-center mt-12">
                <button
                  type="button"
                  onClick={handleMoreBlogs}
                  className="bg-[#914719] text-white px-10 py-3 rounded-full font-semibold hover:bg-[#713719] hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                >
                  More Blogs →
                </button>
              </div>
            )}

            {!hasMoreBlogs && blogs.length > BLOGS_PER_LOAD && (
              <p className="text-center text-stone-500 mt-10">
                You have viewed all blogs.
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default Blog;
