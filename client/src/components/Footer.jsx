
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cachedGet, getCachedData } from "../utils/storeCache";

const quickLinks = [
  { name: "Home", path: "/" },
  { name: "About Us", path: "/about" },
  { name: "Blog", path: "/blog" },
  { name: "FAQ", path: "/faq" },
  { name: "Contact", path: "/contact" },
  { name: "My Cart", path: "/cart" },
];

const categories = [
  { name: "Cakes", path: "/cakes" },
  { name: "Wedding Cakes", path: "/cakes?sub=wedding" },
  { name: "Birthday Cakes", path: "/cakes?sub=birthday" },
  { name: "Pastry", path: "/pastry" },
  { name: "Chocolates", path: "/chocolates" },
];

function SocialIcon({ type }) {
  if (type === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
        <defs>
          <linearGradient id="instagram-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFD776" />
            <stop offset="30%" stopColor="#F56040" />
            <stop offset="60%" stopColor="#C13584" />
            <stop offset="100%" stopColor="#833AB4" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="url(#instagram-gradient)" strokeWidth="2" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="url(#instagram-gradient)" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="#E1306C" />
      </svg>
    );
  }

  if (type === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
        <path
          fill="#1877F2"
          d="M24 12a12 12 0 1 0-13.875 11.86v-8.39H7.08V12h3.045V9.35c0-3.005 1.79-4.665 4.53-4.665 1.31 0 2.68.235 2.68.235v2.945h-1.51c-1.49 0-1.955.925-1.955 1.875V12h3.325l-.53 3.47h-2.795v8.39A12.003 12.003 0 0 0 24 12"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#25D366" />
      <path
        fill="#fff"
        d="M17.45 14.15c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.8-1.49-1.78-1.66-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47s1.06 2.87 1.21 3.07c.15.2 2.09 3.19 5.06 4.47.7.3 1.25.49 1.68.62.7.22 1.34.19 1.84.12.56-.08 1.75-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z"
      />
    </svg>
  );
}

function Footer() {
  const year = new Date().getFullYear();

  const [settings, setSettings] = useState({
    siteName: "Sweet Oven",
    tagline: "Freshly Baked Happiness",
    logo: "",
    email: "",
    phone: "",
    address: "",
    socialLinks: {
      instagram: "",
      facebook: "",
      whatsapp: "",
      youtube: "",
    },
  });

  useEffect(() => {
    let cancelled = false;

    const cached = getCachedData("/website-settings");
    if (cached) {
      setSettings((prev) => ({
        ...prev,
        ...cached,
        socialLinks: {
          ...prev.socialLinks,
          ...(cached.socialLinks || {}),
        },
      }));
    }

    const fetchSettings = async () => {
      try {
        const data = await cachedGet("/website-settings");
        if (cancelled || !data) return;
        setSettings((prev) => ({
          ...prev,
          ...data,
          socialLinks: {
            ...prev.socialLinks,
            ...(data.socialLinks || {}),
          },
        }));
      } catch (error) {
        console.error("Footer settings error:", error);
      }
    };

    fetchSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  const socials = [
    {
      name: "Instagram",
      url: settings.socialLinks?.instagram,
      type: "instagram",
    },
    {
      name: "Facebook",
      url: settings.socialLinks?.facebook,
      type: "facebook",
    },
    {
      name: "WhatsApp",
      url: settings.socialLinks?.whatsapp,
      type: "whatsapp",
    },
  ].filter((item) => item.url);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addressUrl = settings.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`
    : "";

  return (
    <footer className="w-full bg-[#241810] text-[#E9DCCB]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 pt-14 lg:pt-16 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3 group">
              {settings.logo ? (
                <img
                  src={settings.logo}
                  alt={settings.siteName}
                  className="max-h-14 max-w-[180px] object-contain"
                />
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-[#E9B96E] text-[#392317] flex items-center justify-center font-heading text-2xl font-bold group-hover:rotate-12 transition-transform duration-300">
                    {(settings.siteName || "S").charAt(0)}
                  </div>
                  <span className="font-heading text-2xl sm:text-3xl font-bold text-white">
                    {settings.siteName}
                  </span>
                </>
              )}
            </Link>

            <p className="text-sm leading-7 mt-5 text-[#CDBBA6] max-w-xs">
              {settings.tagline || "Freshly baked happiness"}
              {" "}with cakes, pastries and chocolates made for your celebrations.
            </p>

            {socials.length > 0 && (
              <>
                <h4 className="text-white font-semibold text-sm mt-7 mb-4">
                  Follow Us
                </h4>

                <div className="flex items-center gap-3">
                  {socials.map((item) => (
                    <a
                      key={item.name}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.name}
                      title={item.name}
                      className="w-11 h-11 rounded-full bg-[#FFF5E8] flex items-center justify-center hover:-translate-y-1 hover:scale-110 transition-all duration-300 shadow-md"
                    >
                      <SocialIcon type={item.type} />
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-heading text-lg font-semibold mb-6">
              Quick Links
            </h3>
            <ul className="space-y-4 text-sm">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-[#CDBBA6] hover:text-[#E9B96E] hover:translate-x-1 inline-block transition-all duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-heading text-lg font-semibold mb-6">
              Our Menu
            </h3>
            <ul className="space-y-4 text-sm">
              {categories.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-[#CDBBA6] hover:text-[#E9B96E] hover:translate-x-1 inline-block transition-all duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-heading text-lg font-semibold mb-6">
              Get In Touch
            </h3>

            <p className="text-sm text-[#CDBBA6] leading-6 mb-6">
              Have something special in mind? We'd love to make your
              celebrations sweeter!
            </p>

            <ul className="space-y-5 text-sm">

              {settings.address && (
                <li className="flex items-start gap-3">
                  <span className="w-9 h-9 shrink-0 rounded-full bg-[#3B2A1E] flex items-center justify-center text-[#E9B96E]">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                  </span>
                  <a
                    href={addressUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#CDBBA6] leading-6 hover:text-[#E9B96E] transition"
                  >
                    {settings.address}
                    <span className="block text-xs text-[#E9B96E] mt-1">
                      View on Google Maps ↗
                    </span>
                  </a>
                </li>
              )}

              {settings.phone && (
                <li className="flex items-center gap-3">
                  <span className="w-9 h-9 shrink-0 rounded-full bg-[#3B2A1E] flex items-center justify-center text-[#E9B96E]">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.35 1.84.58 2.8.7a2 2 0 0 1 1.73 2.03Z" />
                    </svg>
                  </span>
                  <a
                    href={`tel:${settings.phone}`}
                    className="text-[#CDBBA6] hover:text-[#E9B96E] transition"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}

              {settings.email && (
                <li className="flex items-center gap-3">
                  <span className="w-9 h-9 shrink-0 rounded-full bg-[#3B2A1E] flex items-center justify-center text-[#E9B96E]">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-[#CDBBA6] hover:text-[#E9B96E] transition break-all"
                  >
                    {settings.email}
                  </a>
                </li>
              )}

            </ul>

            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 mt-7 bg-[#E9B96E] text-[#392317] px-7 py-3 rounded-full text-sm font-semibold hover:bg-[#F4CB8C] hover:-translate-y-1 transition-all duration-300 shadow-lg"
            >
              Send an Enquiry
              <span>↗</span>
            </Link>
          </div>
        </div>
      </div>
 
{/* Bottom Bar */}
<div className="border-t border-[#4A372C]">
  <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">

    {/* Copyright + Credits */}
    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs sm:text-sm text-[#B9A48D] text-center">

      <span>
        © {year} {settings.siteName || "Sweet Oven"} Bakery. All rights reserved.
      </span>

      <span className="hidden sm:inline text-[#6B5748]">|</span>

      <span>
        Made with <span className="text-red-400">♥</span>
      </span>

      <span className="hidden sm:inline text-[#6B5748]">|</span>

      <span>
        Made by{" "}
        <a
          href="https://github.com/vishakhar-07"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact me"
          className="font-semibold text-[#E9B96E] hover:text-white transition-colors duration-300"
        >
          Vishakha Rathod
        </a>
      </span>

    </div>

    {/* Back To Top */}
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      className="w-10 h-10 rounded-full bg-[#E9B96E] text-[#392317] flex items-center justify-center hover:bg-white hover:-translate-y-1 transition-all duration-300 shrink-0"
    >
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="m18 15-6-6-6 6" />
      </svg>
    </button>

  </div>
</div>


    </footer>
  );
}

export default Footer;
