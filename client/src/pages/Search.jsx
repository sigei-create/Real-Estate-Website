
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaBed, FaBath } from 'react-icons/fa';

export default function Search() {
    const location = useLocation();
    const navigate = useNavigate();

    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [showMore, setShowMore] = useState(false);

    const [sidebarData, setSidebarData] = useState({
        searchTerm: '',
        type: 'all',
        offer: false,
        furnished: false,
        parking: false,
        minPrice: '',
        maxPrice: '',
        bedrooms: '',
        bathrooms: '',
        sort: 'createdAt',
        order: 'desc',
    });

    // Read filters from URL
    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);

        setSidebarData({
            searchTerm: urlParams.get('searchTerm') || '',
            type: urlParams.get('type') || 'all',
            offer: urlParams.get('offer') === 'true',
            furnished: urlParams.get('furnished') === 'true',
            parking: urlParams.get('parking') === 'true',
            minPrice: urlParams.get('minPrice') || '',
            maxPrice: urlParams.get('maxPrice') || '',
            bedrooms: urlParams.get('bedrooms') || '',
            bathrooms: urlParams.get('bathrooms') || '',
            sort: urlParams.get('sort') || 'createdAt',
            order: urlParams.get('order') || 'desc',
        });
    }, [location.search]);

    // Fetch listings whenever URL filters change
    useEffect(() => {
        const fetchListings = async () => {
            setLoading(true);
            setShowMore(false);

            const urlParams = new URLSearchParams(location.search);
            urlParams.set('limit', '9');
            urlParams.set('startIndex', '0');

            try {
                const response = await fetch(
                    `/api/listing/get?${urlParams.toString()}`
                );

                if (!response.ok) {
                    throw new Error('Failed to fetch properties.');
                }

                const data = await response.json();

                setListings(data.listings || []);
                setShowMore((data.listings || []).length === 9);
            } catch (error) {
                console.error(error);
                setListings([]);
            } finally {
                setLoading(false);
            }
        };

        fetchListings();
    }, [location.search]);

    // Handle changes in filter inputs
    const handleChange = (e) => {
        const { id, value, type, checked } = e.target;

        setSidebarData((prev) => ({
            ...prev,
            [id]: type === 'checkbox' ? checked : value,
        }));
    };

    // Submit search filters
    const handleSubmit = (e) => {
        e.preventDefault();

        if (
            sidebarData.minPrice !== '' &&
            sidebarData.maxPrice !== '' &&
            Number(sidebarData.minPrice) > Number(sidebarData.maxPrice)
        ) {
            alert('Minimum price cannot exceed maximum price.');
            return;
        }

        const urlParams = new URLSearchParams();

        if (sidebarData.searchTerm.trim()) {
            urlParams.set('searchTerm', sidebarData.searchTerm.trim());
        }

        if (sidebarData.type !== 'all') {
            urlParams.set('type', sidebarData.type);
        }

        if (sidebarData.offer) {
            urlParams.set('offer', 'true');
        }

        if (sidebarData.furnished) {
            urlParams.set('furnished', 'true');
        }

        if (sidebarData.parking) {
            urlParams.set('parking', 'true');
        }

        if (sidebarData.minPrice !== '') {
            urlParams.set('minPrice', sidebarData.minPrice);
        }

        if (sidebarData.maxPrice !== '') {
            urlParams.set('maxPrice', sidebarData.maxPrice);
        }

        if (sidebarData.bedrooms !== '') {
            urlParams.set('bedrooms', sidebarData.bedrooms);
        }

        if (sidebarData.bathrooms !== '') {
            urlParams.set('bathrooms', sidebarData.bathrooms);
        }

        urlParams.set('sort', sidebarData.sort);
        urlParams.set('order', sidebarData.order);

        navigate(`/search?${urlParams.toString()}`);
    };

    // Load more listings without replacing existing results
    const handleShowMore = async () => {
        const urlParams = new URLSearchParams(location.search);

        urlParams.set('limit', '9');
        urlParams.set('startIndex', String(listings.length));

        setLoadingMore(true);

        try {
            const response = await fetch(
                `/api/listing/get?${urlParams.toString()}`
            );

            if (!response.ok) {
                throw new Error('Failed to fetch more properties.');
            }

            const data = await response.json();
            const newListings = data.listings || [];

            setListings((prev) => [...prev, ...newListings]);
            setShowMore(newListings.length === 9);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingMore(false);
        }
    };

    return (
        <div className="flex flex-col md:flex-row">

            {/* SIDEBAR */}
            <div className="p-7 border-b-2 md:border-r-2 md:border-b-0 md:min-h-screen">
                <form onSubmit={handleSubmit} className="flex flex-col gap-8">

                    {/* Search Term */}
                    <div className="flex items-center gap-2">
                        <label className="font-semibold whitespace-nowrap">
                            Search Term:
                        </label>

                        <input
                            type="text"
                            id="searchTerm"
                            placeholder="Location or keyword"
                            value={sidebarData.searchTerm}
                            onChange={handleChange}
                            className="border rounded-lg p-3 w-full"
                        />
                    </div>

                    {/* Property Type */}
                    <div className="flex flex-wrap gap-2 items-center">
                        <label className="font-semibold">Type:</label>

                        <select
                            id="type"
                            value={sidebarData.type}
                            onChange={handleChange}
                            className="border rounded-lg p-3"
                        >
                            <option value="all">Rent & Sale</option>
                            <option value="rent">Rent</option>
                            <option value="sale">Sale</option>
                        </select>
                    </div>

                    {/* Minimum Price */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="minPrice" className="font-semibold">
                            Minimum Price (KSh):
                        </label>

                        <input
                            type="number"
                            id="minPrice"
                            min="0"
                            placeholder="e.g. 10000"
                            value={sidebarData.minPrice}
                            onChange={handleChange}
                            className="border rounded-lg p-3 w-full"
                        />
                    </div>

                    {/* Maximum Price */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="maxPrice" className="font-semibold">
                            Maximum Price (KSh):
                        </label>

                        <input
                            type="number"
                            id="maxPrice"
                            min="0"
                            placeholder="e.g. 50000"
                            value={sidebarData.maxPrice}
                            onChange={handleChange}
                            className="border rounded-lg p-3 w-full"
                        />
                    </div>

                    {/* Bedrooms */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="bedrooms" className="font-semibold">
                            Minimum Bedrooms:
                        </label>

                        <select
                            id="bedrooms"
                            value={sidebarData.bedrooms}
                            onChange={handleChange}
                            className="border rounded-lg p-3"
                        >
                            <option value="">Any bedrooms</option>
                            <option value="1">1+ bedroom</option>
                            <option value="2">2+ bedrooms</option>
                            <option value="3">3+ bedrooms</option>
                            <option value="4">4+ bedrooms</option>
                            <option value="5">5+ bedrooms</option>
                        </select>
                    </div>

                    {/* Bathrooms */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="bathrooms" className="font-semibold">
                            Minimum Bathrooms:
                        </label>

                        <select
                            id="bathrooms"
                            value={sidebarData.bathrooms}
                            onChange={handleChange}
                            className="border rounded-lg p-3"
                        >
                            <option value="">Any bathrooms</option>
                            <option value="1">1+ bathroom</option>
                            <option value="2">2+ bathrooms</option>
                            <option value="3">3+ bathrooms</option>
                            <option value="4">4+ bathrooms</option>
                            <option value="5">5+ bathrooms</option>
                        </select>
                    </div>

                    {/* Offers */}
                    <div className="flex gap-2 items-center">
                        <input
                            type="checkbox"
                            id="offer"
                            checked={sidebarData.offer}
                            onChange={handleChange}
                        />
                        <label htmlFor="offer">Show offers only</label>
                    </div>

                    {/* Furnished */}
                    <div className="flex gap-2 items-center">
                        <input
                            type="checkbox"
                            id="furnished"
                            checked={sidebarData.furnished}
                            onChange={handleChange}
                        />
                        <label htmlFor="furnished">Furnished</label>
                    </div>

                    {/* Parking */}
                    <div className="flex gap-2 items-center">
                        <input
                            type="checkbox"
                            id="parking"
                            checked={sidebarData.parking}
                            onChange={handleChange}
                        />
                        <label htmlFor="parking">Parking available</label>
                    </div>

                    {/* Sorting */}
                    <div className="flex flex-wrap gap-2 items-center">
                        <label className="font-semibold">Sort:</label>

                        <select
                            id="sort"
                            value={sidebarData.sort}
                            onChange={handleChange}
                            className="border rounded-lg p-3"
                        >
                            <option value="createdAt">Latest</option>
                            <option value="regularPrice">Price</option>
                        </select>

                        <select
                            id="order"
                            value={sidebarData.order}
                            onChange={handleChange}
                            className="border rounded-lg p-3"
                        >
                            <option value="desc">Descending</option>
                            <option value="asc">Ascending</option>
                        </select>
                    </div>

                    {/* Search Button */}
                    <button
                        type="submit"
                        className="bg-slate-700 text-white uppercase rounded-lg p-3 hover:opacity-95"
                    >
                        Search
                    </button>

                </form>
            </div>

            {/* RESULTS */}
            <div className="flex-1 p-7">
                <h1 className="text-3xl font-semibold text-slate-700 border-b pb-3">
                    Property Results
                </h1>

                {loading && (
                    <p className="text-center text-lg text-slate-500 mt-8">
                        Loading properties...
                    </p>
                )}

                {!loading && listings.length === 0 && (
                    <p className="text-center text-lg text-slate-500 mt-8">
                        No properties found.
                    </p>
                )}

                {!loading && listings.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mt-7">

                        {listings.map((listing) => (
                            <div
                                key={listing._id}
                                className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow overflow-hidden"
                            >
                                <Link to={`/listing/${listing._id}`}>
                                    <img
                                        src={
                                            listing.imageUrls?.[0] ||
                                            'https://placehold.co/600x400?text=Property'
                                        }
                                        alt={listing.name}
                                        className="w-full h-56 object-cover"
                                    />
                                </Link>

                                <div className="p-4">
                                    <Link to={`/listing/${listing._id}`}>
                                        <h2 className="text-xl font-semibold text-slate-800 truncate">
                                            {listing.name}
                                        </h2>
                                    </Link>

                                    <p className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                                        <FaMapMarkerAlt className="text-green-600" />
                                        {listing.address}
                                    </p>

                                    <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                                        {listing.description}
                                    </p>

                                    <div className="flex gap-4 mt-4 text-sm text-gray-600">
                                        <span className="flex items-center gap-2">
                                            <FaBed />
                                            {listing.bedrooms} beds
                                        </span>

                                        <span className="flex items-center gap-2">
                                            <FaBath />
                                            {listing.bathrooms} baths
                                        </span>
                                    </div>

                                    <div className="mt-4">
                                        <span className="text-xs uppercase font-bold text-green-700">
                                            {listing.type}
                                        </span>

                                        <p className="text-xl font-bold text-slate-800 mt-1">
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
                            </div>
                        ))}

                    </div>
                )}

                {/* Show More */}
                {!loading && showMore && (
                    <button
                        onClick={handleShowMore}
                        disabled={loadingMore}
                        className="text-green-700 hover:underline text-center w-full mt-7 disabled:opacity-50"
                    >
                        {loadingMore ? 'Loading more properties...' : 'Show more properties'}
                    </button>
                )}
            </div>
        </div>
    );
}
