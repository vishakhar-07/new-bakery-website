

import React from 'react';


const moments = [
  {
    title: 'The Art of Baking',
    subtitle: 'Every creation starts with love.',
    image: 'https://images.pexels.com/photos/37105711/pexels-photo-37105711.jpeg?cs=srgb&dl=pexels-amar-37105711.jpg&fm=jpg',
    number: '01',
  },
  {
    title: 'Sweet Celebrations',
    subtitle: 'Making birthdays unforgettable.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVg5GoX5lC8Rj1Ze0NivlKZ9YrcYtX4bPfKvvRHHANpA&s=10',
    number: '02',
  },
  {
    title: 'Wedding Magic',
    subtitle: 'Beautiful cakes for beautiful moments.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRwXHrgkjifZ8ZVF63nj_HuWj1SdlAXFctUzhx6oJOMrw&s=10',
    number: '03',
  },
  {
    title: 'Freshly Crafted',
    subtitle: 'Little treats, endless happiness.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9i-UxvV-5wUwg7_2NHzwdTSa5vJe5jIM-mqGkLbXBLg&s=10',
    number: '04',
  },
  {
    title: 'Chocolate Stories',
    subtitle: 'A little chocolate makes everything better.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvuFTg2q6oWQ3fWgKNNKDkJzu_P8jCdb8h5TYEXePIIg&s=10',
    number: '05',
  },
  {
    title: 'Made Just for You',
    subtitle: 'Your imagination, our creation.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmunvd2ccx18Ls3vhpCMqMmQPXqbemmvQcEHusa3WX9Q&s=10',
    number: '06',
  },
];


function MomentsInMaking() {
  return (
    <section className="bg-[#fffaf4] py-16 md:py-24 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">

        {/* Heading */}
        <div className="mb-10 md:mb-14 text-center md:text-left">
          <span className="text-[#9b5738] text-xs font-bold tracking-[4px] uppercase">
            Behind Every Sweet Moment
          </span>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mt-4">
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl md:text-6xl font-bold text-[#35251e]">
                Moments in the
                <span className="text-[#9b5738]"> Making.</span>
              </h2>

              <p className="text-stone-600 mt-3 text-sm md:text-base">
                A little glimpse into the love, passion and art behind every creation.
              </p>
            </div>

            <span className="text-[#9b5738] text-sm font-semibold tracking-wide">
              MADE WITH LOVE ♡
            </span>
          </div>
        </div>

        {/* Cards Grid - Proper Sizing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">

          {moments.map((moment) => (
            <div
              key={moment.number}
              className="group relative h-[400px] sm:h-[430px] lg:h-[460px] w-full rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 ease-out bg-[#221814]"
            >
              {/* Image */}
              <img
                src={moment.image}
                alt={moment.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out opacity-90 group-hover:opacity-100"
              />

              {/* Base Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10 group-hover:from-black/95 group-hover:via-black/50 transition-all duration-500" />

              {/* Transparent Floral / Subtle Glow Pattern on Hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] transition-opacity duration-700 pointer-events-none" />

              {/* Top Number Badge */}
              <span className="absolute top-5 left-5 text-white text-xs tracking-[3px] border border-white/40 rounded-full px-3.5 py-1.5 backdrop-blur-md bg-black/20 group-hover:bg-white group-hover:text-[#35251e] group-hover:border-white transition-all duration-300">
                {moment.number}
              </span>

              {/* Hover Brand Label */}
              <span className="absolute top-6 right-5 text-amber-200/90 text-[10px] tracking-[2px] uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-500 font-medium">
                Sweet Oven ♡
              </span>

              {/* Bottom Content Area */}
              <div className="absolute bottom-0 left-0 w-full p-6 md:p-8 text-white z-10">
                <p className="text-amber-300 text-[10px] tracking-[3px] uppercase mb-2 opacity-90 group-hover:translate-y-0 transition-all duration-300">
                  Sweet Oven Bakery
                </p>

                <h3 className="font-heading text-2xl md:text-3xl font-bold leading-tight group-hover:text-amber-100 transition-colors duration-300">
                  {moment.title}
                </h3>

                <p className="text-white/80 text-sm mt-2 max-h-0 opacity-0 overflow-hidden group-hover:max-h-20 group-hover:opacity-100 transition-all duration-500 ease-in-out">
                  {moment.subtitle}
                </p>

                <div className="w-10 h-[2px] bg-amber-400 mt-4 group-hover:w-20 transition-all duration-500" />
              </div>
            </div>
          ))}

        </div>

        {/* Footer Link */}
        <div className="mt-12 text-center">
          <a
            href="/"
            className="inline-block text-xs font-semibold text-stone-500 hover:text-[#9b5738] tracking-[3px] uppercase transition-colors"
          >
            EXPLORE OUR SWEET WORLD →
          </a>
        </div>

      </div>
    </section>
  );
}

export default MomentsInMaking;