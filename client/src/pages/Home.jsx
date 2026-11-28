import Seo from '../components/Seo';
import { SITE_NAME, SITE_URL, DEFAULT_TITLE, DEFAULT_DESCRIPTION, BUSINESS, absoluteUrl } from '../config/site';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Categories from '../components/home/Categories';
import CakeTypes from '../components/home/CakeTypes';
import MomentsInMaking from '../components/home/MomentsInMaking';
import CustomCakeButton from '../components/CustomCakeButton';
import BlogPreview from '../components/home/BlogPreview';
import Reveal from '../components/Reveal';
import FAQ from './FAQ';
import HowItWorks from '../components/home/HowItWorks';

// Rotating words with matching themes and emojis
const words = [
  { text: 'Birthday', icon: '🎂' },
  { text: 'Wedding', icon: '💍' },
  { text: 'Custom', icon: '✨' },
  { text: 'Anniversary', icon: '🥂' },
];

const quickLinks = [
  { name: 'Birthday Cakes', path: '/cakes?sub=birthday', icon: '🎂' },
  { name: 'Wedding Cakes', path: '/cakes?sub=wedding', icon: '💍' },
  { name: 'Custom Cakes', path: '/cakes?sub=custom', icon: '✨' },
  { name: 'Pastry', path: '/pastry', icon: '🥐' },
  { name: 'Chocolates', path: '/chocolates', icon: '🍫' },
];

const highlights = [
  { label: 'Fresh Baked Daily', icon: '🥐' },
  { label: '100% Eggless Available', icon: '🌿' },
  { label: 'Express Delivery in Indore', icon: '⚡' },
];

const features = [
  {
    title: 'Baked Fresh Daily',
    text: 'Crafted every morning using premium butter, fresh ingredients, and traditional baking techniques.',
    icon: '🥐',
    badge: 'Pure & Fresh',
    number: '01',
  },
  {
    title: 'Custom 3D & Theme Designs',
    text: 'Your imagination, our artistry. From multi-tier wedding centerpieces to handcrafted birthday themes.',
    icon: '🎂',
    badge: 'Handcrafted',
    number: '02',
  },
  {
    title: 'Safe Express Delivery',
    text: 'Special temperature-controlled delivery boxes to ensure your cake reaches you in picture-perfect shape.',
    icon: '🚚',
    badge: 'On-Time',
    number: '03',
  },
];

function Home() {
  const [index, setIndex] = useState(0);

  // Auto-rotate the animated word every 2.8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % words.length);
    }, 2800);

    return () => clearInterval(timer);
  }, []);

  return (
    <>

   <Seo
  title="Fresh Cakes, Pastries & Chocolates in Indore"
  description="Order delicious birthday cakes, wedding cakes, custom designer cakes, fresh pastries and chocolates from Sweet Oven Bakery in Indore. Explore our collection."
  path="/"
  jsonLd={[
    {
      '@context': 'https://schema.org',
      '@type': 'Bakery',
      name: SITE_NAME,
      url: SITE_URL,
      image: absoluteUrl('/images/hero6.jpg'),
      telephone: BUSINESS.phone,
      email: BUSINESS.email,
      address: { '@type': 'PostalAddress', ...BUSINESS.address },
      areaServed: BUSINESS.address.addressLocality,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ]}
/>
      {/* Crisp text animation */}
      <style>{`
        @keyframes textSlideIn {
          0% {
            opacity: 0;
            transform: translateY(16px) scale(0.96);
            filter: blur(2px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0px);
          }
        }

        .animate-word-slide {
          display: inline-flex;
          animation: textSlideIn 0.38s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* ===================== HERO SECTION ===================== */}
      {/* Optimized height & padding so Quick Categories fit on Windows laptop screens */}
      <section className="hero-section relative flex items-start overflow-hidden bg-stone-900">
        
        {/* Background Image */}
        <img
          src="/images/hero6.jpg"
          alt="Freshly baked cakes at Sweet Oven"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Clean, high-clarity overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/25" />

        {/* Hero Content (Compact Spacing for 100% Screen Visibility) */}
        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 lg:pt-8 pb-10 lg:pb-12 z-10">
          <div className="max-w-2xl text-white">

            {/* Bakery Brand Pill Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white text-[11px] sm:text-xs font-semibold px-3.5 py-1.5 rounded-full tracking-wider shadow-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>SWEET OVEN BAKERY · INDORE</span>
              <span className="text-white/40">|</span>
              <span className="text-amber-300 font-medium">Baking Fresh Daily</span>
            </div>

            {/* Main Headline (Adjusted size so it doesn't push categories down) */}
            <h1 className="font-heading text-3xl sm:text-5xl lg:text-5xl font-bold leading-[1.14] mt-3 tracking-tight">
              <span className="block text-white drop-shadow-sm">
                Fresh &amp; Delicious
              </span>

              {/* Dynamic Animated Word */}
              <span className="block mt-1 sm:mt-1.5 items-center flex-wrap gap-x-2.5">
                <span
                  key={words[index].text}
                  className="animate-word-slide items-center gap-2 bg-gradient-to-r bg-clip-text text-transparent font-extrabold drop-shadow-[0_2px_12px_rgba(251,191,36,0.4)]"
                  style={{
                    backgroundImage: `linear-gradient(to right, #fde68a, #f59e0b, #fbbf24)`,
                  }}
                >
                  <span>{words[index].text}</span>
                  <span className="text-2xl sm:text-4xl drop-shadow-none select-none">
                    {words[index].icon}
                  </span>
                </span>{' '}
                <span className="text-white">Cakes</span>
              </span>
            </h1>

            {/* Word Progress Dots / Ticker */}
            <div className="flex items-center gap-1.5 mt-2.5">
              {words.map((item, i) => (
                <button
                  key={item.text}
                  onClick={() => setIndex(i)}
                  aria-label={`Show ${item.text} cakes`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index
                      ? 'w-6 bg-amber-400 shadow-sm shadow-amber-400/50'
                      : 'w-2 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
              <span className="text-[11px] text-white/50 ml-1.5 font-mono">
                0{index + 1} / 0{words.length}
              </span>
            </div>

            {/* Compact Description */}
            <p className="text-xs sm:text-sm lg:text-base text-stone-200/90 mt-3 leading-relaxed max-w-lg font-normal">
              Order handcrafted birthday, wedding, and customized designer cakes, 
              pastries, and artisanal chocolates. Baked fresh with love and delivered on time in Indore.
            </p>

            {/* Quick Feature Badges */}
            <div className="flex flex-wrap gap-2 mt-3.5">
              {highlights.map((h) => (
                <span
                  key={h.label}
                  className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-stone-200 bg-white/10 backdrop-blur-sm border border-white/15 px-2.5 py-1 rounded-full"
                >
                  <span>{h.icon}</span>
                  <span>{h.label}</span>
                </span>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 mt-5">
              <Link
                to="/cakes"
                className="group relative inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 text-stone-900 font-bold px-7 py-3 rounded-full text-xs sm:text-sm shadow-md shadow-amber-500/25 hover:shadow-amber-500/40 hover:from-amber-300 hover:to-amber-400 hover:-translate-y-0.5 transition-all duration-300"
              >
                <span>Order a Cake</span>
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <CustomCakeButton
                className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white text-white hover:text-stone-900 border border-white/40 hover:border-white px-7 py-2.5 rounded-full text-xs sm:text-sm font-semibold backdrop-blur-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
              >
                ✨ Custom Order
              </CustomCakeButton>
            </div>

            {/* Quick Category Chips (Now Fully Visible on Laptop/Desktop Screens) */}
            <div className="mt-5 pt-3.5 border-t border-white/15">
              <span className="block text-[11px] uppercase tracking-wider text-white/60 mb-2 font-medium">
                Quick Category Shortcuts:
              </span>
              <div className="flex flex-wrap gap-2">
                {quickLinks.map((item) => (
                  <Link
                    key={item.name}
                    to={item.path}
                    className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-amber-400 hover:text-stone-950 backdrop-blur-md border border-white/20 hover:border-amber-400 text-stone-100 text-xs px-3.5 py-1.5 rounded-full font-medium transition-all duration-300 hover:scale-105"
                  >
                    <span>{item.icon}</span>
                    <span>{item.name}</span>
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Minimal Bottom Line */}
        <div className="absolute bottom-0 left-0 w-full h-5 bg-gradient-to-t from-[#fff8f1]/50 to-transparent pointer-events-none" />
      </section>

      {/* ===================== FEATURES SECTION ("THE SWEET OVEN PROMISE") ===================== */}
      {/* Directly starts after hero, 4 stats cards removed as requested */}
      <section className="features-section bg-[#fff8f1] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block text-amber-700 bg-amber-100/80 border border-amber-200/80 font-bold text-xs tracking-widest uppercase px-4 py-1.5 rounded-full mb-3">
              THE SWEET OVEN PROMISE
            </span>

            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-stone-900 tracking-tight">
              A Little More Love in Every Bite
            </h2>

            <p className="text-stone-600 mt-3.5 text-base sm:text-lg leading-relaxed">
              Every creation is made from scratch with zero compromises on ingredients, taste, or hygiene.
            </p>
          </div>

          {/* Feature Cards Grid */}
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((item) => (
              <div
                key={item.title}
                className="feature-card group relative bg-white rounded-3xl p-7 sm:p-8 border border-orange-100 shadow-sm hover:shadow-2xl hover:border-amber-200 hover:-translate-y-2 transition-all duration-300 overflow-hidden flex flex-col justify-between"
              >
                {/* Background Ambient Hover Glow */}
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-36 h-36 bg-amber-100/60 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />

                {/* Top Number Accent */}
                <span className="absolute top-6 right-7 text-5xl font-heading font-black text-orange-100/70 select-none group-hover:text-amber-200/60 transition-colors duration-300">
                  {item.number}
                </span>

                <div>
                  {/* Icon Container */}
                  <div className="feature-icon w-14 h-14 rounded-2xl bg-gradient-to-br from-[#fff0df] to-[#ffebd2] border border-orange-200/60 flex items-center justify-center text-3xl mb-5 shadow-sm group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                    {item.icon}
                  </div>

                  {/* Feature Badge */}
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200/60 px-2.5 py-1 rounded-md mb-2.5">
                    {item.badge}
                  </span>

                  {/* Title */}
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-stone-900 group-hover:text-amber-700 transition-colors duration-300">
                    {item.title}
                  </h3>

                  {/* Text */}
                  <p className="text-sm sm:text-base text-stone-600 mt-2.5 leading-relaxed">
                    {item.text}
                  </p>
                </div>

                {/* Expanding Accent Bar */}
                <div className="w-12 h-1.5 bg-amber-400 rounded-full mt-7 group-hover:w-28 transition-all duration-500 ease-out" />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ===================== CATEGORIES ===================== */}
      <Reveal>
        <Categories />
      </Reveal>

      {/* ===================== CAKE TYPES ===================== */}
      <Reveal>
        <CakeTypes />
      </Reveal>

      {/* ===================== HOW IT WORKS ===================== */}
      <Reveal>
        <HowItWorks />
      </Reveal>

      {/* ===================== MOMENTS IN THE MAKING ===================== */}
      <Reveal>
        <MomentsInMaking />
      </Reveal>

      {/* ===================== BLOG PREVIEW ===================== */}
      <Reveal>
        <BlogPreview />
      </Reveal>

      {/* ===================== FAQ ===================== */}
      <Reveal>
        <FAQ embedded />
      </Reveal>
    </>
  );
}

export default Home;