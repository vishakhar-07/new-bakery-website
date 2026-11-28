
import { useState } from 'react';
import Seo from '../components/Seo';

const faqs = [
  {
    question: 'How can I place an order?',
    answer:
      'Browse our products, select your favourite cake, choose the available options, add it to your cart, and proceed to checkout to place your order.',
  },
  {
    question: 'Can I customize my cake?',
    answer:
      'Yes! You can select available cake sizes and flavours and share your customization requirements while placing your order.',
  },
  {
    question: 'Can I order a cake for a special occasion?',
    answer:
      'Absolutely! You can explore our cakes for birthdays, weddings, anniversaries, and other special occasions.',
  },
  {
    question: 'What cake flavours are available?',
    answer:
      'We offer a variety of flavours, including Chocolate, Vanilla, Butterscotch, Black Forest, Red Velvet, and more. Available options may vary by product.',
  },
  {
    question: 'Can I choose the cake size?',
    answer:
      'Yes! You can select from the available size options on the product page.',
  },
  {
    question: 'How can I contact Sweet Oven?',
    answer:
      'You can reach us through the Contact Us page on our website for order-related questions and other enquiries.',
  },
  {
    question: 'How can I check my order details?',
    answer:
      'Please keep your order confirmation details handy. You can contact our team for assistance with your order.',
  },
  {
    question: 'Can I cancel my order?',
    answer:
      'For cancellation requests, please contact our team as soon as possible. Cancellation depends on the order status.',
  },
  {
    question: 'What if I have an issue with my order?',
    answer:
      'Please contact us through the Contact Us page and share your order details so our team can assist you.',
  },
];

function FAQ({embedded=false}) {
  const [activeQuestion, setActiveQuestion] = useState(0);

  const toggleQuestion = (index) => {
    setActiveQuestion((prev) => (prev === index ? null : index));
  };

  return (
    <section className="bg-white py-16 md:py-24">

    {!embedded && (
  <Seo
    title="FAQ - Cake Ordering, Delivery & Customisation"
    description="Answers to common questions about ordering cakes, customisation, flavours, sizes and delivery from Sweet Oven Bakery, Indore."
    jsonLd={{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    }}
  />
)}

      <div className="max-w-[1400px] mx-auto px-5 md:px-10">

        {/* Heading */}
        <div className="text-center mb-12 md:mb-16">
          <h2 className="font-heading text-4xl md:text-6xl font-bold text-[#171717]">
            Frequently Asked{' '}
            <span className="text-[#914719]">Questions</span>
          </h2>

          <p className="max-w-3xl mx-auto mt-5 text-sm md:text-lg leading-8 text-stone-700">
            Browse through our frequently asked questions for quick answers.
            If you still need assistance, feel free to reach out to us!
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="max-w-[1200px] mx-auto space-y-4">

          {faqs.map((faq, index) => {
            const isOpen = activeQuestion === index;

            return (
              <div
                key={index}
                className={`rounded-xl border transition-all duration-300 ${
                  isOpen
                    ? 'border-[#914719] shadow-sm'
                    : 'border-[#d9b9a6] hover:border-[#914719]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleQuestion(index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 md:px-7 py-5 text-left"
                >
                  <span
                    className={`text-sm md:text-base font-bold transition-colors duration-300 ${
                      isOpen ? 'text-[#914719]' : 'text-[#171717]'
                    }`}
                  >
                    {faq.question}
                  </span>

                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white text-lg font-bold transition-all duration-300 ${
                      isOpen
                        ? 'bg-[#914719] rotate-180'
                        : 'bg-[#914719]'
                    }`}
                  >
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-500 ease-in-out ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 md:px-7 pb-6 text-sm md:text-lg leading-7 md:leading-8 text-stone-700">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

        </div>

        {/* Contact Link */}
        <div className="text-center mt-12">
          <p className="text-stone-600 text-sm md:text-base">
            Still have questions?
          </p>

          <a
            href="/contact"
            className="inline-block mt-4 rounded-full bg-[#914719] px-8 py-3 text-white text-sm font-semibold hover:bg-[#713719] hover:-translate-y-1 transition-all duration-300"
          >
            Contact Us →
          </a>
        </div>

      </div>
    </section>
  );
}

export default FAQ;
