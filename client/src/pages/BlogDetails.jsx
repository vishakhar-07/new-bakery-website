
import { useEffect, useState } from "react";
import { cachedGet, getCachedData } from "../utils/storeCache";
import { Link, useNavigate, useParams } from "react-router-dom";
import Seo from "../components/Seo";
import { SITE_NAME, absoluteUrl } from "../config/site";

function BlogDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(() => getCachedData(`/blogs/${slug}`) || null);
  const [loading, setLoading] = useState(() => !getCachedData(`/blogs/${slug}`));
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const cached = getCachedData(`/blogs/${slug}`);

    if (cached) {
      setBlog(cached);
      setLoading(false);
    } else {
      setLoading(true);
      setBlog(null);
    }
    setError("");

    cachedGet(`/blogs/${slug}`)
      .then((data) => {
        if (cancelled) return;
        setBlog(data);

        if (data.slug && data.slug !== slug) {
          navigate(`/blog/${data.slug}`, { replace: true });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Blog details error:", err);
        if (!cached) {
          setBlog(null);
          setError("Blog could not be found.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, navigate]);

  if (loading) {
    return <p className="text-center py-20">Loading blog...</p>;
  }

  if (error || !blog) {
    return (
      <div className="text-center py-20 bg-cream">
        <Seo title="Blog Not Found" noindex />

        <h2 className="font-heading text-3xl font-bold">
          Blog Not Found
        </h2>

        <Link
          to="/blog"
          className="text-brand underline mt-5 inline-block"
        >
          Back to Blogs
        </Link>
      </div>
    );
  }

  const blogPath = `/blog/${blog.slug || blog._id}`;

  const blogDescription =
    blog.metaDescription || blog.excerpt || blog.content;

  return (
    <div className="bg-cream min-h-screen text-choco">

      {/* Blog SEO */}
      <Seo
        title={blog.metaTitle || blog.title}
        description={blogDescription}
        image={blog.coverImage}
        path={blogPath}
        type="article"
        publishedTime={blog.createdAt}
        modifiedTime={blog.updatedAt}
        author={blog.author || SITE_NAME}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: blog.title,
            description: blog.metaDescription || blog.excerpt || undefined,
            image: blog.coverImage
              ? [absoluteUrl(blog.coverImage)]
              : undefined,
            datePublished: blog.createdAt,
            dateModified: blog.updatedAt || blog.createdAt,
            author: {
              "@type": "Person",
              name: blog.author || SITE_NAME,
            },
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
            },
            mainEntityOfPage: absoluteUrl(blogPath),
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
              {
                "@type": "ListItem",
                position: 3,
                name: blog.title,
                item: absoluteUrl(blogPath),
              },
            ],
          },
        ]}
      />

      <article className="max-w-4xl mx-auto px-6 py-14">

        <Link
          to="/blog"
          className="text-brand font-semibold text-sm hover:underline"
        >
          ← Back to Blogs
        </Link>

        <p className="text-brand uppercase tracking-widest text-sm font-semibold mt-10">
          Sweet Oven Journal
        </p>

        <h1 className="font-heading text-3xl md:text-5xl font-bold mt-4 leading-tight">
          {blog.title}
        </h1>

        <div className="flex flex-wrap gap-4 text-sm text-stone-500 mt-5">
          <span>By {blog.author || "Sweet Oven"}</span>

          <span>
            {blog.createdAt
              ? new Date(blog.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : ""}
          </span>
        </div>

        {blog.coverImage && (
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="w-full h-[280px] md:h-[450px] object-cover rounded-2xl mt-10"
          />
        )}

        {blog.excerpt && (
          <p className="text-lg text-stone-600 font-medium leading-8 mt-10">
            {blog.excerpt}
          </p>
        )}

        <div className="mt-8 text-stone-700 leading-8 whitespace-pre-line">
          {blog.content}
        </div>

        <div className="border-t border-orange-200 mt-14 pt-8 text-center">
          <h2 className="font-heading text-2xl font-bold">
            Want Something Sweet?
          </h2>

          <p className="text-stone-600 mt-2">
            Explore our delicious collection of cakes and treats.
          </p>

          <Link
            to="/cakes"
            className="inline-block mt-5 bg-brand text-white px-7 py-3 rounded-full font-semibold"
          >
            Explore Cakes
          </Link>
        </div>

      </article>
    </div>
  );
}

export default BlogDetails;
