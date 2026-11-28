// One place for everything SEO needs to know about the business.
// Set VITE_SITE_URL in client/.env for production, e.g. https://sweetoven.in

export const SITE_NAME = "Sweet Oven Bakery";

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== "undefined" ? window.location.origin : "")
).replace(/\/+$/, "");

export const DEFAULT_TITLE =
  "Sweet Oven Bakery | Cakes, Pastries & Chocolates in Indore";

export const DEFAULT_DESCRIPTION =
  "Order freshly baked birthday cakes, wedding cakes, custom cakes, pastries and chocolates from Sweet Oven Bakery, Indore. Express delivery available.";

// Used when a page has no image of its own (social share preview)
export const DEFAULT_IMAGE = "/images/hero6.jpg";

export const BUSINESS = {
  phone: "+918778098564",
  email: "info@bakery.com",
  address: {
    streetAddress: "Shagun Tower, Vijaynagar",
    addressLocality: "Indore",
    addressRegion: "Madhya Pradesh",
    addressCountry: "IN",
  },
};

// "/blog/my-post" -> "https://yoursite.com/blog/my-post"
export const absoluteUrl = (path = "/") => {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};
