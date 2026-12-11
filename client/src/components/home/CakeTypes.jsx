import { Link } from 'react-router-dom';
import { prefetchGet } from '../../utils/storeCache';

const cakeTypes = [
  {
    name: 'Wedding Cakes',
    text: 'Elegant multi-tier designs for your big day.',
    sub: 'wedding',
    image: '/images/wedding.jpg',
  },
  {
    name: 'Birthday Cakes',
    text: 'Fun, colourful cakes in your favourite flavours.',
    sub: 'birthday',
    image: '/images/birthday.jpg',
  },
  {
    name: 'Custom Cakes',
    text: 'Share your idea and we will bake it for you.',
    sub: 'custom',
    image: '/images/custom.jpg',
  },
  {
    name: 'Cake with Flowers',
    text: 'A cake and a fresh bouquet, gifted together.',
    sub: 'flowers',
    image: '/images/flowers.jpg',
  },
];

function CakeTypes() {
  return (
    <section className="bg-[#FBEEE2]">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-brand text-sm font-semibold tracking-widest">
              CAKE COLLECTION
            </p>
            <h2 className="font-heading text-3xl lg:text-4xl font-bold mt-3">
              A cake for every moment
            </h2>
          </div>
          <Link to="/cakes" className="text-brand text-sm font-semibold">
            See all cakes
          </Link>
        </div>

        <div className="grid gap-6 mt-12 sm:grid-cols-2 lg:grid-cols-4">
          {cakeTypes.map((cake) => (
            <Link
              key={cake.sub}
              to={`/cakes?sub=${cake.sub}`}
              onMouseEnter={() => prefetchGet('/products', { params: { category: 'cakes', subCategory: cake.sub } })}
              onFocus={() => prefetchGet('/products', { params: { category: 'cakes', subCategory: cake.sub } })}
              className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition"
            >
              <div className="h-60 overflow-hidden">
                <img
                  src={cake.image}
                  alt={cake.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-5">
                <h3 className="font-heading text-xl font-semibold">{cake.name}</h3>
                <p className="text-stone-600 text-sm mt-2 mb-4">{cake.text}</p>
                <span className="inline-block bg-brand text-white px-5 py-2.5 rounded-full text-sm font-semibold">
                  View Cake
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CakeTypes;