
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaBed, FaBath } from 'react-icons/fa';

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await fetch('/api/listing/get?limit=9');

        if (!response.ok) {
          throw new Error('Failed to fetch properties.');
        }

        const data = await response.json();
        setListings(data.listings || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5">

      {/* HERO SECTION */}
      <section className="py-12 sm:py-16 md:py-20 text-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800 mb-4 sm:mb-6 leading-tight">
          Find Your Dream Home
        </h1>

        <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto mb-6 sm:mb-8 leading-relaxed">
          Discover beautiful properties for rent and sale.
          Find a place that feels like home.
        </p>

        <Link
          to="/search"
          className="inline-block bg-slate-700 text-white px-6 sm:px-8 py-3 rounded-lg hover:bg-slate-800 transition-colors text-sm sm:text-base"
        >
          Explore Properties
        </Link>
      </section>

      {/* LISTINGS SECTION */}
      <section className="my-8 sm:my-10">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-5 sm:mb-6">
          Latest Properties
        </h2>

        {loading && (
          <p className="text-center text-gray-500 py-10">
            Loading properties...
          </p>
        )}

        {error && (
          <p className="text-center text-red-600 py-10">
            {error}
          </p>
        )}

        {!loading && !error && listings.length === 0 && (
          <p className="text-gray-500 py-10 text-center">
            No properties available yet.
          </p>
        )}

        {/* RESPONSIVE PROPERTY GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">

          {listings.map((listing) => (
            <Link
              to={`/listing/${listing._id}`}
              key={listing._id}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 min-w-0"
            >
              {/* Property Image */}
              <div className="relative">
                <img
                  src={
                    listing.imageUrls?.[0] ||
                    'https://placehold.co/600x400?text=Property'
                  }
                  alt={listing.name}
                  className="w-full h-48 sm:h-52 md:h-56 object-cover"
                />

                {listing.offer && (
                  <span className="absolute top-3 left-3 bg-green-700 text-white text-xs font-semibold px-3 py-1 rounded-md">
                    Special Offer
                  </span>
                )}
              </div>

              {/* Property Information */}
              <div className="p-4">

                <h3 className="text-lg sm:text-xl font-semibold text-slate-800 truncate">
                  {listing.name}
                </h3>

                <p className="flex items-start gap-2 text-sm text-gray-500 mt-2">
                  <FaMapMarkerAlt className="text-green-600 mt-1 shrink-0" />
                  <span className="break-words">{listing.address}</span>
                </p>

                <p className="text-sm text-gray-600 mt-3 line-clamp-2 leading-relaxed">
                  {listing.description}
                </p>

                {/* Property Features */}
                <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm text-gray-600">
                  <span className="flex items-center gap-2">
                    <FaBed className="text-slate-500" />
                    {listing.bedrooms} beds
                  </span>

                  <span className="flex items-center gap-2">
                    <FaBath className="text-slate-500" />
                    {listing.bathrooms} baths
                  </span>
                </div>

                {/* Property Type and Price */}
                <div className="mt-4 border-t border-gray-100 pt-3">
                  <span className="text-xs uppercase font-bold text-green-700">
                    {listing.type}
                  </span>

                  <p className="text-lg sm:text-xl font-bold text-slate-800 mt-1">
                    KSh {Number(
                      listing.offer
                        ? listing.discountPrice
                        : listing.regularPrice
                    ).toLocaleString('en-KE')}
                  </p>

                  {listing.offer && (
                    <p className="text-sm text-gray-400 line-through">
                      KSh {Number(
                        listing.regularPrice
                      ).toLocaleString('en-KE')}
                    </p>
                  )}
                </div>

              </div>
            </Link>
          ))}

        </div>
      </section>
    </main>
  );
}
