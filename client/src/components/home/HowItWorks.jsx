
const steps = [
  {
    number: "01",
    title: "Choose Your Cake",
    description: "Explore our collection and pick your favourite sweet creation.",
    doodle: "cake",
  },
  {
    number: "02",
    title: "Freshly Baked",
    description: "Our bakers prepare every cake fresh with love and care.",
    doodle: "baking",
  },
  {
    number: "03",
    title: "Packed With Love",
    description: "Your cake is carefully packed for a perfect surprise.",
    doodle: "gift",
  },
  {
    number: "04",
    title: "At Your Doorstep",
    description: "Your delicious treat arrives fresh and ready to enjoy.",
    doodle: "delivery",
  },
];

function Doodle({ type }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  return (
    <svg
      viewBox="0 0 120 120"
      className="w-28 h-28 text-[#805638] group-hover:-rotate-6 group-hover:scale-110 transition-all duration-500"
      {...common}
    >
      {type === "cake" && (
        <>
          <path d="M22 76 Q60 69 98 76 L91 99 Q60 106 29 99 Z" />
          <path d="M29 76 Q40 65 50 76 Q62 63 73 76 Q85 66 98 76" />
          <path d="M37 57 Q60 49 83 57 L83 75 Q60 81 37 75 Z" />
          <path d="M37 57 Q48 45 60 57 Q72 44 83 57" />
          <path d="M60 48 C51 39 62 31 60 22" />
          <path d="M60 22 Q48 30 60 36 Q72 29 60 22" />
          <path d="M22 108 Q60 112 98 108" />
          <path d="M16 47 l5 -4 M96 38 l5 5 M20 25 l5 3" />
        </>
      )}

      {type === "baking" && (
        <>
          <path d="M23 67 Q60 88 97 67 L89 100 Q60 112 31 100 Z" />
          <path d="M28 67 Q60 58 92 67" />
          <path d="M42 57 L62 22" />
          <path d="M48 61 L72 25" />
          <path d="M39 53 L54 67 M45 42 L61 57 M52 31 L68 47" />
          <path d="M76 22 Q87 15 92 25" />
          <path d="M20 38 l-6 -5 M98 48 l7 -4" />
          <path d="M40 91 Q60 98 80 91" />
        </>
      )}

      {type === "gift" && (
        <>
          <path d="M23 51 L97 51 L91 101 L29 101 Z" />
          <path d="M19 42 L101 42 L98 55 L22 55 Z" />
          <path d="M60 42 C25 42 30 12 49 21 Q60 27 60 42" />
          <path d="M60 42 C95 42 90 12 71 21 Q60 27 60 42" />
          <path d="M60 43 L60 101" />
          <path d="M39 73 Q60 80 81 73" />
          <path d="M14 19 l5 5 M103 25 l-5 5 M12 82 l7 -2" />
        </>
      )}

      {type === "delivery" && (
        <>
          <circle cx="36" cy="88" r="12" />
          <circle cx="86" cy="88" r="12" />
          <path d="M36 88 L49 57 L70 57 L86 88 L54 88 L49 57" />
          <path d="M70 57 L77 43 L91 43" />
          <path d="M49 57 L39 48 L30 48" />
          <path d="M54 42 L76 42 L76 57 L54 57 Z" />
          <path d="M54 42 Q65 34 76 42" />
          <path d="M60 35 Q48 26 58 19 Q69 12 64 7" />
          <path d="M15 107 Q60 112 105 107" />
          <path d="M98 22 l6 -5 M17 29 l-5 -5" />
        </>
      )}
    </svg>
  );
}

function HowItWorks() {
  return (
    <section className="bg-[#FBF0E4] py-20 px-5 overflow-hidden">
      <div className="max-w-7xl mx-auto">

        {/* Heading */}
        <div className="text-center mb-16">
          <span className="text-[#986B47] text-xs tracking-[4px] uppercase font-semibold">
            The Sweet Journey
          </span>

          <h2 className="font-heading text-4xl md:text-5xl text-[#392719] mt-4">
            From Our Oven{" "}
            <span className="italic text-[#A8754D]">To You</span>
          </h2>

          <p className="text-[#80664F] mt-4 max-w-xl mx-auto">
            A little love, a little magic, and four simple steps
            to make your celebrations sweeter.
          </p>
        </div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Dotted connecting line - desktop only */}
          <div className="hidden lg:block absolute z-0 left-[12%] right-[12%] top-[88px] border-t-2 border-dashed border-[#B58A64] opacity-60" />

          {steps.map((item) => (
            <div
              key={item.number}
              className="group relative z-10 text-center"
            >
              {/* Doodle circle */}
              <div className="relative mx-auto w-44 h-44 rounded-full border-2 border-dashed border-[#C6A17E] bg-[#FFF9F1] flex items-center justify-center transition-all duration-500 group-hover:border-[#805638] group-hover:bg-white group-hover:-translate-y-2 group-hover:shadow-lg">

                <Doodle type={item.doodle} />

                {/* Step number */}
                <span className="absolute -top-3 -left-2 bg-[#805638] text-white w-10 h-10 rounded-full flex items-center justify-center font-heading text-sm shadow-md">
                  {item.number}
                </span>

                {/* Decorative star */}
                <span className="absolute bottom-3 right-2 text-[#B58A64] text-xl">
                  ✳
                </span>
              </div>

              {/* Text */}
              <h3 className="font-heading text-xl font-bold text-[#392719] mt-7 mb-3">
                {item.title}
              </h3>

              <p className="text-sm text-[#80664F] leading-7 max-w-[230px] mx-auto">
                {item.description}
              </p>

              <div className="w-10 h-[2px] bg-[#B58A64] mx-auto mt-5 group-hover:w-20 transition-all duration-500" />
            </div>
          ))}

        </div>

        {/* Bottom tagline */}
        <div className="text-center mt-16">
          <span className="text-[#B58A64] text-2xl">✳</span>
          <p className="text-[#986B47] italic font-heading text-lg mt-2">
            Made with love, baked with happiness.
          </p>
        </div>

      </div>
    </section>
  );
}

export default HowItWorks;
