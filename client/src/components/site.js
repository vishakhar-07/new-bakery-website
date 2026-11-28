
export const SITE_NAME = "Sweet Oven Bakery";

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== "undefined" ? window.location.origin : "")
).replace(/\/+$/, "");

export const DEFAULT_TITLE =
  "Sweet Oven Bakery Indore | Cakes, Pastries & Chocolates";

export const DEFAULT_DESCRIPTION =
  "Discover freshly baked cakes, birthday cakes, wedding cakes, pastries and chocolates at Sweet Oven Bakery in Vijay Nagar, Indore. Explore our collection and order your favourites.";

export const DEFAULT_IMAGE = "/images/hero6.jpg";

export const BUSINESS = {
  name: "Sweet Oven Bakery",
  phone: "+918778098564",
  email: "info@bakery.com",
  address: {
    streetAddress: "Shagun Tower, Vijay Nagar",
    addressLocality: "Indore",
    addressRegion: "Madhya Pradesh",
    postalCode: "",
    addressCountry: "IN",
  },
};

export const absoluteUrl = (path = "/") => {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};
