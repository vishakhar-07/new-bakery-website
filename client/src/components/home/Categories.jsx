import { Link } from 'react-router-dom';
import { prefetchGet } from '../../utils/storeCache';

const categories = [
  {
    name: 'Cakes',
    text: 'Wedding, birthday, custom and flower cakes.',
    path: '/cakes',
    image: '/images/cakes.jpg',
  },
  {
    name: 'Pastry',
    text: 'Crunchy, buttery and baked in small batches.',
    path: '/pastry',
    image: '/images/pastry.jpg',
  },
  {
    name: 'Chocolates',
    text: 'Handmade chocolates and gift boxes.',
    path: '/chocolates',
    image: '/images/chocolates.jpg',
  },
];

function Categories() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-20">
      <div className="text-center max-w-xl mx-auto">
        <p className="text-brand text-sm font-semibold tracking-widest">OUR MENU</p>
        <h2 className="font-heading text-3xl lg:text-4xl font-bold mt-3">
          What are you craving today?
        </h2>
      </div>

      <div className="grid gap-7 mt-14 md:grid-cols-3">
        {categories.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            onMouseEnter={() => prefetchGet('/products', { params: { category: item.path.slice(1) } })}
            onFocus={() => prefetchGet('/products', { params: { category: item.path.slice(1) } })}
            className="group block bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition"
          >
            <div className="h-60 overflow-hidden">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
            </div>
            <div className="p-6">
              <h3 className="font-heading text-2xl font-semibold">{item.name}</h3>
              <p className="text-stone-600 text-sm mt-2">{item.text}</p>
              <span className="inline-block mt-4 text-brand text-sm font-semibold">
                View all {item.name.toLowerCase()}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default Categories;