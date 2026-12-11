import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { cachedGet, getCachedData, isCacheFresh } from "../utils/storeCache";
import ProductCard from "../components/ProductCard";
import CustomCakeButton from "../components/CustomCakeButton";
import Reveal from "../components/Reveal";
import Seo from "../components/Seo";
import { absoluteUrl } from "../config/site";

const categorySeo = {
  cakes: {
    title: "Cakes - Birthday, Wedding & Custom Cakes in Indore",
    description:
      "Order fresh birthday cakes, wedding cakes, custom designer cakes and flower cakes in Indore from Sweet Oven Bakery.",
  },
  pastry: {
    title: "Fresh Pastries in Indore | Sweet Oven Bakery",
    description:
      "Explore soft, fresh and delicious pastries baked daily at Sweet Oven Bakery in Indore. Discover our pastry collection.",
  },
  chocolates: {
    title: "Handmade Chocolates in Indore | Sweet Oven Bakery",
    description:
      "Explore handmade chocolates and gifting treats from Sweet Oven Bakery in Indore, perfect for celebrations and special occasions.",
  },
  cupcakes: {
    title: "Fresh Cupcakes in Indore | Sweet Oven Bakery",
    description:
      "Explore delicious freshly baked cupcakes at Sweet Oven Bakery in Indore, including chocolate, vanilla, red velvet and strawberry cupcakes.",
  },
};

const subCategorySeo = {
  wedding: {
    title: "Wedding Cakes in Indore | Sweet Oven Bakery",
    description:
      "Explore beautiful wedding cakes in Indore, including elegant designs and custom cakes for your special celebration.",
  },
  birthday: {
    title: "Birthday Cakes in Indore | Sweet Oven Bakery",
    description:
      "Order delicious birthday cakes in Indore, with creative designs and flavours for memorable celebrations.",
  },
  custom: {
    title: "Custom Designer Cakes in Indore | Sweet Oven Bakery",
    description:
      "Discover custom designer cakes in Indore. Share your ideas and get a personalised cake made for your celebration.",
  },
  flower: {
    title: "Flower Cakes in Indore | Sweet Oven Bakery",
    description:
      "Explore beautiful flower cakes in Indore, crafted for birthdays, anniversaries and special celebrations.",
  },
};

function getInitialProducts(category, sub) {
  const params = { category };
  if (sub) params.subCategory = sub;

  const exactCached = getCachedData("/products", params);
  if (Array.isArray(exactCached)) {
    return { items: exactCached, hasImmediateData: true };
  }

  if (sub) {
    const parentCached = getCachedData("/products", { category });
    if (Array.isArray(parentCached)) {
      const normalizedSub = sub.toLowerCase();
      return {
        items: parentCached.filter(
          (item) => (item.subCategory || "").toLowerCase() === normalizedSub
        ),
        hasImmediateData: true,
      };
    }
  }

  return { items: [], hasImmediateData: false };
}

function ProductsPage({ category: categoryProp, title: titleProp }) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = categoryProp || slug || "";
  const sub = searchParams.get("sub") || "";

  const [products, setProducts] = useState(
    () => getInitialProducts(category, sub).items
  );
  const [categories, setCategories] = useState(() => {
    const cached = getCachedData("/categories");
    return Array.isArray(cached) ? cached : [];
  });
  const [subCategories, setSubCategories] = useState(() => {
    const cached = getCachedData("/subcategories");
    return Array.isArray(cached) ? cached : [];
  });
  const [loading, setLoading] = useState(
    () => !getInitialProducts(category, sub).hasImmediateData
  );
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      cachedGet("/categories"),
      cachedGet("/subcategories"),
    ])
      .then(([categoryData, subCategoryData]) => {
        if (cancelled) return;
        setCategories(Array.isArray(categoryData) ? categoryData : []);
        setSubCategories(
          Array.isArray(subCategoryData) ? subCategoryData : []
        );
      })
      .catch(() => {
        if (!cancelled) {
          setCategories([]);
          setSubCategories([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setError("");

    const params = { category };
    if (sub) params.subCategory = sub;

    const initial = getInitialProducts(category, sub);
    if (initial.hasImmediateData) {
      setProducts(initial.items);
      setLoading(false);
      if (isCacheFresh("/products", params)) {
        return () => {
          cancelled = true;
        };
      }
    } else {
      setProducts([]);
      setLoading(true);
    }

    cachedGet("/products", { params })
      .then((data) => {
        if (!cancelled) {
          setProducts(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (!cancelled && !initial.hasImmediateData) {
          setError("Could not load products. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, sub]);

  const currentCategory = useMemo(
    () => categories.find((item) => item.slug === category),
    [categories, category]
  );

  const currentSubCategories = useMemo(
    () =>
      subCategories.filter((item) => {
        const parentSlug =
          typeof item.category === "object"
            ? item.category?.slug
            : item.category;
        return parentSlug === category && item.isActive !== false;
      }),
    [subCategories, category]
  );

  const pageTitle =
    titleProp ||
    currentCategory?.name ||
    category.charAt(0).toUpperCase() + category.slice(1);

  const selectedSubCategory = currentSubCategories.find(
    (item) => item.slug === sub
  );
  const selectedSeo =
    (category === "cakes" && subCategorySeo[sub]) ||
    (sub
      ? {
          title: `${selectedSubCategory?.name || sub} | Sweet Oven Bakery`,
          description: `Explore ${selectedSubCategory?.name || sub} at Sweet Oven Bakery in Indore.`,
        }
      : categorySeo[category]);

  const seoTitle = selectedSeo?.title || `${pageTitle} | Sweet Oven Bakery`;
  const seoDescription =
    selectedSeo?.description ||
    `Explore our ${pageTitle.toLowerCase()} collection at Sweet Oven Bakery in Indore.`;

  const canonicalPath = sub
    ? `${categoryProp ? `/${category}` : `/category/${category}`}?sub=${encodeURIComponent(sub)}`
    : categoryProp
      ? `/${category}`
      : `/category/${category}`;

  return (
    <section className="w-full max-w-none mx-0 px-3 sm:px-4 lg:px-6 xl:px-8 py-12 lg:py-16">
      <Seo
        title={seoTitle}
        description={seoDescription}
        path={canonicalPath}
        jsonLd={
          products.length
            ? {
                "@context": "https://schema.org",
                "@type": "ItemList",
                name: seoTitle,
                itemListElement: products.slice(0, 24).map((product, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: product.name,
                  url: absoluteUrl(`/product/${product.slug || product._id}`),
                })),
              }
            : undefined
        }
      />

      <h1 className="font-heading text-3xl sm:text-4xl font-bold">
        {pageTitle}
      </h1>

      {currentSubCategories.length > 0 && (
        <div className="flex flex-wrap gap-3 mt-8">
          <button
            onClick={() => setSearchParams({})}
            className={
              !sub
                ? "bg-brand text-white px-5 py-2 rounded-full text-sm font-semibold"
                : "bg-white border border-orange-200 px-5 py-2 rounded-full text-sm font-semibold"
            }
          >
            All
          </button>

          {currentSubCategories.map((item) => (
            <button
              key={item._id || item.slug}
              onClick={() => setSearchParams({ sub: item.slug })}
              className={
                sub === item.slug
                  ? "bg-brand text-white px-5 py-2 rounded-full text-sm font-semibold"
                  : "bg-white border border-orange-200 px-5 py-2 rounded-full text-sm font-semibold"
              }
            >
              {item.name}
            </button>
          ))}
        </div>
      )}

      {loading && <p className="mt-8">Loading...</p>}
      {error && <p className="mt-8 text-red-700">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p className="mt-8">No products found.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6 mt-10">
        {products.map((product, index) => (
          <Reveal key={product._id} delay={(index % 4) * 50}>
            <ProductCard product={product} priority={index < 4} />
          </Reveal>
        ))}
      </div>

      {category === "cakes" && (
        <div className="mt-12 bg-[#FBEEE2] rounded-2xl p-5 sm:p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-heading text-xl font-semibold">
              Cannot find your cake?
            </p>
            <p className="text-sm text-stone-600 mt-1">
              Tell us your idea and we will bake it for you.
            </p>
          </div>
          <CustomCakeButton className="bg-brand text-white px-6 py-3 rounded-full text-sm font-semibold">
            Order a Custom Cake
          </CustomCakeButton>
        </div>
      )}
    </section>
  );
}

export default ProductsPage;
