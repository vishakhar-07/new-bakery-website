
import Seo from "../components/Seo";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

function About() {
  const pageRef = useRef(null);

  useEffect(() => {
    const elements = pageRef.current?.querySelectorAll(".about-reveal");

    if (!elements) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("about-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("about-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={pageRef} className="bg-cream text-choco overflow-hidden">

      <Seo
  title="About Us - Our Story & Fresh Baking Promise"
  description="Meet the Sweet Oven Bakery team in Indore. Learn how we bake fresh cakes, pastries and chocolates with love for every celebration."
/>

      <style>{`
        .about-reveal {
          opacity: 0;
          transform: translateY(35px);
          transition: opacity 0.8s ease, transform 0.8s ease;
        }

        .about-reveal.about-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .about-hero-text {
          animation: aboutFadeUp 1s ease both;
        }

        .about-hero-image {
          animation: aboutZoom 1.2s ease both;
        }

        .about-float {
          animation: aboutFloat 4s ease-in-out infinite;
        }

        .about-image {
          transition: transform 0.6s ease;
        }

        .about-image:hover {
          transform: scale(1.06);
        }

        .about-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .about-card:hover {
          transform: translateY(-9px);
          box-shadow: 0 18px 35px rgba(80, 50, 30, 0.12);
        }

        @keyframes aboutFadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes aboutZoom {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes aboutFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }

        @media (prefers-reduced-motion: reduce) {
          .about-reveal, .about-hero-text, .about-hero-image,
          .about-float, .about-image, .about-card {
            animation: none !important;
            transition: none !important;
            transform: none !important;
            opacity: 1 !important;
          }
        }
      `}</style>

      {/* Hero Section */}
      <section className="bg-[#FBEEE2] px-6 py-16 md:py-24">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">

          <div className="about-hero-text">
            <p className="text-brand uppercase tracking-[3px] text-sm font-semibold">
              Welcome to Sweet Oven
            </p>

            <h1 className="font-heading text-4xl md:text-6xl font-bold mt-5 leading-tight">
              Every Sweet Has a
              <span className="block text-brand italic">
                Story to Tell.
              </span>
            </h1>

            <p className="text-stone-600 leading-8 mt-6 max-w-lg">
              A little sweetness can make an ordinary day
              extraordinary. Discover our love for beautiful
              cakes, delicious pastries and handmade chocolates.
            </p>

            <Link
              to="/cakes"
              className="inline-block mt-8 bg-brand text-white px-8 py-3 rounded-full font-semibold hover:bg-[#70472f] transition"
            >
              Explore Our Collection
            </Link>
          </div>

          <div className="about-hero-image relative">
            <div className="rounded-[35px] overflow-hidden shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85"
                alt="Beautiful celebration cake"
                className="w-full h-[350px] md:h-[470px] object-cover"
              />
            </div>

            <div className="about-float absolute -bottom-6 -left-4 md:-left-8 bg-white rounded-2xl shadow-lg p-5">
              <p className="text-3xl">🎂</p>
              <p className="font-heading font-bold mt-1">
                Baked with Love
              </p>
              <p className="text-xs text-stone-500">
                Sweet moments, always
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Our Story */}
      <section className="max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-14 items-center">

        <div className="about-reveal relative">
          <div className="rounded-3xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1000&q=85"
              alt="Freshly baked bakery treats"
              className="about-image w-full h-[380px] object-cover"
            />
          </div>

          <div className="absolute -bottom-5 -right-4 bg-[#FBEEE2] rounded-2xl p-5 shadow-md">
            <p className="font-heading text-xl font-bold">
              A Taste of Happiness
            </p>
            <p className="text-sm text-stone-600 mt-1">
              In every little bite.
            </p>
          </div>
        </div>

        <div className="about-reveal">
          <p className="text-brand uppercase tracking-widest text-sm font-semibold">
            Who We Are
          </p>

          <h2 className="font-heading text-3xl md:text-5xl font-bold mt-4 leading-tight">
            A Little Bakery,
            <span className="text-brand"> A Lot of Love.</span>
          </h2>

          <p className="text-stone-600 leading-8 mt-6">
            Sweet Oven is all about bringing happiness through
            delicious baked treats. We love creating beautiful
            celebration cakes, freshly prepared pastries and
            delightful chocolates.
          </p>

          <p className="text-stone-600 leading-8 mt-4">
            Whether you are celebrating a birthday, wedding,
            anniversary or simply treating yourself, we want
            every sweet moment to feel special.
          </p>

          <p className="font-heading text-xl italic text-brand mt-6">
            "Made to sweeten your special moments."
          </p>
        </div>

      </section>

      {/* Values */}
      <section className="bg-[#FBEEE2] px-6 py-20">
        <div className="max-w-6xl mx-auto text-center">

          <div className="about-reveal">
            <p className="text-brand uppercase tracking-widest text-sm font-semibold">
              What Makes Us Special
            </p>

            <h2 className="font-heading text-3xl md:text-5xl font-bold mt-4">
              Made with Care, Served with Love
            </h2>

            <p className="text-stone-600 mt-4 max-w-xl mx-auto">
              It's the little details that make every sweet
              creation memorable.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7 mt-14">

            {[
              {
                icon: "❤️",
                title: "Made with Love",
                description: "Every creation is prepared with attention, passion and care.",
              },
              {
                icon: "🌿",
                title: "Quality Ingredients",
                description: "A focus on delicious flavours and carefully selected ingredients.",
              },
              {
                icon: "🎁",
                title: "Special Moments",
                description: "Sweet treats to bring joy to everyday moments and celebrations.",
              },
            ].map((item, index) => (
              <div
                key={item.title}
                className="about-reveal about-card bg-white rounded-3xl p-9 shadow-sm"
                style={{ transitionDelay: `${index * 120}ms` }}
              >
                <span className="text-5xl">{item.icon}</span>

                <h3 className="font-heading text-xl font-bold mt-5">
                  {item.title}
                </h3>

                <p className="text-stone-600 text-sm leading-7 mt-3">
                  {item.description}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="max-w-6xl mx-auto px-6 py-24">

        <div className="text-center about-reveal">
          <p className="text-brand uppercase tracking-widest text-sm font-semibold">
            A Little Visual Treat
          </p>

          <h2 className="font-heading text-3xl md:text-5xl font-bold mt-4">
            Made to Make You Smile
          </h2>

          <p className="text-stone-600 mt-4">
            A glimpse into the sweet world of baking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">

          <div className="about-reveal rounded-3xl overflow-hidden h-72">
            <img
              src="https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=800&q=85"
              alt="Beautiful cupcakes"
              className="about-image w-full h-full object-cover"
            />
          </div>

          <div className="about-reveal rounded-3xl overflow-hidden h-72">
            <img
              src="https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=800&q=85"
              alt="Sweet bakery treats"
              className="about-image w-full h-full object-cover"
            />
          </div>

          <div className="about-reveal rounded-3xl overflow-hidden h-72">
            <img
              src="https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=800&q=85"
              alt="Delicious celebration dessert"
              className="about-image w-full h-full object-cover"
            />
          </div>

        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#FBEEE2] px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto about-reveal">

          <span className="text-5xl">🧁</span>

          <h2 className="font-heading text-3xl md:text-5xl font-bold mt-5">
            Life is Better with Something Sweet!
          </h2>

          <p className="text-stone-600 mt-5 leading-8">
            Thank you for being a part of our sweet journey.
            We look forward to making your moments even more special.
          </p>

          <Link
            to="/cakes"
            className="inline-block mt-8 bg-brand text-white px-8 py-3 rounded-full font-semibold hover:bg-[#70472f] hover:-translate-y-1 transition duration-300"
          >
            Discover Our Cakes
          </Link>

        </div>
      </section>

    </div>
  );
}

export default About;
