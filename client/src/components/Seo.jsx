import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  SITE_NAME,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  absoluteUrl,
} from "../config/site";

const JSON_LD_ID = "seo-json-ld";

const setTag = (tag, attr, key, value, valueAttr) => {
  const selector = `${tag}[${attr}="${key}"]`;
  let el = document.head.querySelector(selector);

  if (!value) {
    el?.remove();
    return;
  }

  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }

  el.setAttribute(valueAttr, value);
};

const setMeta = (name, value) => setTag("meta", "name", name, value, "content");
const setProperty = (name, value) =>
  setTag("meta", "property", name, value, "content");

const clean = (text = "", max = 160) => {
  const plain = String(text).replace(/\s+/g, " ").trim();
  return plain.length > max ? `${plain.slice(0, max - 1).trim()}…` : plain;
};

function Seo({
  title,
  description,
  image,
  path,
  type = "website",
  noindex = false,
  publishedTime,
  modifiedTime,
  author,
  jsonLd,
}) {
  const { pathname } = useLocation();

  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const fullTitle = title
      ? title.includes(SITE_NAME)
        ? title
        : `${title} | ${SITE_NAME}`
      : DEFAULT_TITLE;

    const desc = clean(description || DEFAULT_DESCRIPTION);
    const canonical = absoluteUrl(path ?? pathname);
    const imageUrl = absoluteUrl(image || DEFAULT_IMAGE);

    document.title = fullTitle;

    setMeta("description", desc);
    setMeta(
      "robots",
      noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"
    );
    setTag("link", "rel", "canonical", noindex ? "" : canonical, "href");

    setProperty("og:site_name", SITE_NAME);
    setProperty("og:type", type);
    setProperty("og:title", fullTitle);
    setProperty("og:description", desc);
    setProperty("og:url", canonical);
    setProperty("og:image", imageUrl);
    setProperty("og:locale", "en_IN");
    setProperty("article:published_time", type === "article" ? publishedTime : "");
    setProperty("article:modified_time", type === "article" ? modifiedTime : "");
    setProperty("article:author", type === "article" ? author : "");

    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", desc);
    setMeta("twitter:image", imageUrl);

    document.getElementById(JSON_LD_ID)?.remove();

    if (jsonLdString) {
      const script = document.createElement("script");
      script.id = JSON_LD_ID;
      script.type = "application/ld+json";
      script.textContent = jsonLdString;
      document.head.appendChild(script);
    }

    return () => document.getElementById(JSON_LD_ID)?.remove();
  }, [
    title,
    description,
    image,
    path,
    pathname,
    type,
    noindex,
    publishedTime,
    modifiedTime,
    author,
    jsonLdString,
  ]);

  return null;
}

export default Seo;