
import Seo from "../components/Seo";
import { useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import api from "../api";
import PhoneInput from "../components/PhoneInput";
import {
  validateName,
  validatePhone,
  validateText,
} from "../utils/validators";

const emptyForm = {
  name: "",
  countryCode: "+91",
  phone: "",
  email: "",
  subject: "",
  message: "",
};

const inputClass =
  "w-full min-w-0 border border-orange-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:border-brand";

const ADDRESS = "Shagun Tower, Vijaynagar, Indore, Madhya Pradesh";

function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [captchaToken, setCaptchaToken] = useState(null);

  const captchaRef = useRef(null);

  const handleChange = (e) => {
    let { name, value } = e.target;

    if (name === "phone") value = value.replace(/\D/g, "");

    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // CAPTCHA validation
    if (!captchaToken) {
      setError("Please verify that you are not a robot.");
      return;
    }

    const problem =
      validateName(form.name) ||
      validatePhone(form.countryCode, form.phone) ||
      validateText(form.subject, {
        label: "Subject",
        maxChars: 60,
        required: false,
      }) ||
      validateText(form.message, {
        label: "Message",
        minWords: 3,
        maxChars: 500,
      });

    if (problem) {
      setError(problem);
      return;
    }

    const { countryCode, phone, ...rest } = form;

    const payload = {
      ...rest,
      name: form.name.trim(),
      message: form.message.trim(),
      phone: countryCode + phone,
      recaptchaToken: captchaToken,
    };

    try {
      setSending(true);

      await api.post("/messages", payload);

      setSuccess(true);
      setForm(emptyForm);
      setCaptchaToken(null);
      captchaRef.current?.reset();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="w-full overflow-hidden bg-[#FBEEE2]">

<Seo
  title="Contact Us - Order Custom Cakes in Indore"
  description="Call, message or visit Sweet Oven Bakery in Vijaynagar, Indore. Share your cake idea and we will bake it for your celebration."
/>

      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">

        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <p className="text-brand text-xs sm:text-sm font-semibold tracking-[3px]">
            CONTACT US
          </p>

          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 leading-tight">
            Let's Make Something Sweet!
          </h1>

          <p className="text-stone-600 mt-3 leading-7 text-sm sm:text-base">
            Have a celebration coming up? Tell us your ideas and
            let us create something special for you.
          </p>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 lg:gap-8 max-w-7xl mx-auto items-stretch">

          {/* Left Column */}
          <div className="flex flex-col gap-5 sm:gap-6 min-w-0">

            {/* Contact Form */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-7 shadow-md min-w-0">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold">
                Send Us a Message
              </h2>

              <p className="text-sm text-stone-500 mt-2 mb-5">
                Fill in the details below and we'll get back to you.
              </p>

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="min-w-0">
                    <label htmlFor="name" className="block text-sm font-medium mb-2">
                      Full Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      maxLength={50}
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className={inputClass}
                    />
                  </div>

                  <div className="min-w-0">
                    <label htmlFor="phone" className="block text-sm font-medium mb-2">
                      Phone Number
                    </label>
                    <PhoneInput
                      countryCode={form.countryCode}
                      phone={form.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div className="min-w-0">
                    <label htmlFor="email" className="block text-sm font-medium mb-2">
                      Email (Optional)
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>

                  <div className="min-w-0">
                    <label htmlFor="subject" className="block text-sm font-medium mb-2">
                      Occasion
                    </label>
                    <input
                      id="subject"
                      name="subject"
                      type="text"
                      maxLength={60}
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="Birthday / Wedding / Custom"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="message" className="block text-sm font-medium mb-2">
                    Your Message
                  </label>

                  <textarea
                    id="message"
                    name="message"
                    rows="4"
                    required
                    maxLength={500}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us about your cake flavour, size, date and design idea..."
                    className={`${inputClass} resize-y`}
                  />

                  <p className="text-xs text-stone-500 mt-1 text-right">
                    {form.message.length}/500
                  </p>
                </div>

                {/* Google reCAPTCHA */}
                <div className="mt-5 overflow-x-auto">
                  <ReCAPTCHA
                    ref={captchaRef}
                    sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                    onChange={(token) => {
                      setCaptchaToken(token);
                      if (token) setError("");
                    }}
                    onExpired={() => setCaptchaToken(null)}
                    onErrored={() => {
                      setCaptchaToken(null);
                      setError(
                        "CAPTCHA verification failed. Please try again."
                      );
                    }}
                  />
                </div>

                {error && (
                  <p className="mt-4 text-red-700 text-sm">{error}</p>
                )}

                {success && (
                  <p className="mt-4 text-green-800 text-sm">
                    Thank you! Your message has been sent. We will contact you soon.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending || !captchaToken}
                  className="mt-5 w-full bg-brand text-white py-3 rounded-full font-semibold hover:bg-[#70472f] transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {sending ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

            {/* Brown CTA */}
            <div className="relative overflow-hidden bg-[#392317] rounded-2xl sm:rounded-3xl px-5 py-7 sm:px-8 sm:py-8 text-center text-white shadow-md">
              <div className="absolute -right-10 -top-12 w-40 h-40 rounded-full border-[20px] border-white/5" />
              <div className="absolute -left-10 -bottom-16 w-48 h-48 rounded-full border-[20px] border-white/5" />

              <div className="relative z-10">
                <p className="text-[#E9B96E] text-xs sm:text-sm tracking-[2px] sm:tracking-[3px] font-semibold">
                  MAKE EVERY MOMENT SWEETER
                </p>

                <h2 className="font-heading text-xl sm:text-2xl font-bold mt-3">
                  Have a Sweet Idea?
                </h2>

                <p className="text-white/70 text-sm mt-2 leading-6">
                  Let's turn your dream cake into something delicious!
                </p>

                <a
                  href="tel:+918778098564"
                  className="inline-flex items-center gap-2 mt-5 bg-[#E9B96E] text-[#392317] px-7 py-3 rounded-full font-semibold text-sm hover:bg-white transition"
                >
                  Call Us Now <span>↗</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Image Card */}
          <div
            className="relative isolate rounded-2xl sm:rounded-3xl overflow-hidden min-h-[620px] sm:min-h-[650px] lg:min-h-0 lg:h-full flex flex-col justify-between p-5 sm:p-7 lg:p-9 text-white bg-cover bg-center shadow-md"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85')",
            }}
          >
            {/* Overlay */}
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/65 via-black/45 to-black/80" />

            <div className="relative z-10">
              <p className="text-[#F5C99D] text-xs sm:text-sm tracking-[2px] sm:tracking-[3px] font-semibold">
                WE'D LOVE TO HEAR FROM YOU
              </p>

              <h2 className="font-heading text-3xl sm:text-4xl lg:text-4xl xl:text-5xl font-bold leading-tight mt-4 sm:mt-5 max-w-lg">
                Your Celebration Deserves a Little Extra Sweetness.
              </h2>

              <p className="text-white/85 leading-7 text-sm mt-4 sm:mt-5 max-w-md">
                From beautiful birthday cakes to elegant wedding
                creations, we're here to make your special moments
                even sweeter.
              </p>

              {/* Features */}
              <div className="space-y-4 sm:space-y-5 mt-7 sm:mt-9">
                <div className="flex gap-3 sm:gap-4 items-center">
                  <span className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-xl">
                    🎂
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold">Custom Cake Designs</h3>
                    <p className="text-sm text-white/75 mt-1">
                      Cakes made around your ideas.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 sm:gap-4 items-center">
                  <span className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-xl">
                    🧁
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold">Freshly Baked</h3>
                    <p className="text-sm text-white/75 mt-1">
                      Fresh treats for every occasion.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 sm:gap-4 items-center">
                  <span className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-xl">
                    🎁
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold">Made with Love</h3>
                    <p className="text-sm text-white/75 mt-1">
                      Every detail made special.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Details */}
            <div className="relative z-10 border-t border-white/30 mt-8 sm:mt-10 pt-5 sm:pt-6">
              <h3 className="font-heading text-xl font-semibold mb-4">
                Get in Touch
              </h3>

              <div className="space-y-3 text-sm text-white/85">
                <a
                  href="tel:+918778098564"
                  className="flex gap-3 items-start hover:text-white"
                >
                  <span className="shrink-0">📞</span>
                  <span>+91 8778098564</span>
                </a>

                <a
                  href="mailto:info@bakery.com"
                  className="flex gap-3 items-start hover:text-white"
                >
                  <span className="shrink-0">✉️</span>
                  <span className="break-all">info@bakery.com</span>
                </a>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=Shagun+Tower+Vijaynagar+Indore+Madhya+Pradesh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-3 items-start leading-6 hover:text-white"
                >
                  <span className="shrink-0">📍</span>
                  <span>{ADDRESS}</span>
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default Contact;
