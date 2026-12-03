
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function Listing() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { currentUser } = useSelector((state) => state.user);

    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');
    const [selectedImage, setSelectedImage] = useState(0);

    useEffect(() => {
        const fetchListing = async () => {
            try {
                setLoading(true);
                setError('');
                setSelectedImage(0);

                const response = await fetch(`/api/listing/get/${id}`, {
                    credentials: 'include',
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Could not load this property.'
                    );
                }

                setListing(data.listing || data);
            } catch (err) {
                setError(err.message || 'Something went wrong.');
            } finally {
                setLoading(false);
            }
        };

        fetchListing();
    }, [id]);

    const handleDeleteListing = async () => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this property? This action cannot be undone.'
        );

        if (!confirmed) return;

        try {
            setDeleting(true);
            setError('');

            const response = await fetch(`/api/listing/delete/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to delete listing.'
                );
            }

            navigate('/');
        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <p className="text-center my-12 text-gray-500">
                Loading property details...
            </p>
        );
    }

    if (error && !listing) {
        return (
            <p className="text-center text-red-600 my-10">
                {error}
            </p>
        );
    }

    if (!listing) {
        return (
            <p className="text-center my-10">
                Property not found.
            </p>
        );
    }

    const formatPrice = (price) =>
        `KSh ${Number(price).toLocaleString('en-KE')}`;

    const currentUserId = currentUser?._id || currentUser?.id;
    const owner = listing.userRef;
    const listingOwnerId = owner?._id || owner;

    const isOwner =
        currentUserId &&
        listingOwnerId &&
        currentUserId.toString() === listingOwnerId.toString();

    // Format Kenyan phone numbers for WhatsApp
    const formatWhatsAppNumber = (phone) => {
        let digits = String(phone || '').replace(/\D/g, '');

        if (digits.startsWith('0')) {
            digits = `254${digits.slice(1)}`;
        } else if (
            digits.length === 9 &&
            (digits.startsWith('7') || digits.startsWith('1'))
        ) {
            digits = `254${digits}`;
        }

        return digits;
    };

    const ownerPhone = owner?.phone || '';
    const whatsappNumber = formatWhatsAppNumber(ownerPhone);

    const validWhatsAppNumber =
        whatsappNumber.length >= 8 &&
        whatsappNumber.length <= 15;

    const whatsappMessage =
        `Hello ${owner?.name || 'Property Owner'}, ` +
        `I am interested in your property: ${listing.name}, ` +
        `located at ${listing.address}. ` +
        `I would like to know more about it.`;

    const whatsappLink = validWhatsAppNumber
        ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
        : '';

    const images = listing.imageUrls || [];

    const displayedPrice = listing.offer
        ? listing.discountPrice
        : listing.regularPrice;

    return (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">

            {/* PROPERTY TITLE */}
            <div className="mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-4xl font-bold text-slate-800 leading-tight">
                    {listing.name}
                </h1>

                <p className="flex items-center gap-2 text-gray-500 mt-3 text-sm sm:text-base">
                    <span>📍</span>
                    {listing.address}
                </p>

                <div className="flex flex-wrap gap-3 mt-5">
                    <span className="bg-red-900 text-white px-4 py-2 rounded-full uppercase text-sm font-medium">
                        {listing.type}
                    </span>

                    {listing.offer && (
                        <span className="bg-green-700 text-white px-4 py-2 rounded-full text-sm font-medium">
                            Special Offer
                        </span>
                    )}
                </div>
            </div>

            {/* PROPERTY GALLERY */}
            <section className="mb-10">
                {images.length > 0 ? (
                    <div className="space-y-4">

                        <div className="overflow-hidden rounded-2xl shadow-lg bg-slate-100">
                            <img
                                src={images[selectedImage]}
                                alt={`${listing.name} main image`}
                                className="w-full h-[360px] sm:h-[500px] object-cover"
                            />
                        </div>

                        {images.length > 1 && (
                            <div className="flex gap-3 overflow-x-auto pb-2">
                                {images.map((image, index) => (
                                    <button
                                        key={`${image}-${index}`}
                                        type="button"
                                        onClick={() => setSelectedImage(index)}
                                        className={`shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                                            selectedImage === index
                                                ? 'border-red-800 shadow-md'
                                                : 'border-transparent opacity-80 hover:opacity-100'
                                        }`}
                                    >
                                        <img
                                            src={image}
                                            alt={`Property image ${index + 1}`}
                                            className="w-28 h-24 sm:w-36 sm:h-28 object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-full h-80 bg-slate-100 rounded-2xl flex items-center justify-center text-gray-500">
                        No property images available.
                    </div>
                )}
            </section>

{/* PROPERTY VIDEO */}
{listing.videoUrl && (
    <section className="mb-10">
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-800 mb-5">
            Property Video
        </h2>

        <div className="overflow-hidden rounded-2xl shadow-lg bg-black">
            <video
                src={listing.videoUrl}
                controls
                playsInline
                preload="metadata"
                className="w-full max-h-[550px] object-contain"
            >
                Your browser does not support video playback.
            </video>
        </div>
    </section>
)}


            {/* PROPERTY CONTENT */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">

                {/* LEFT SIDE */}
                <div className="md:col-span-2">

                    {/* PRICE */}
                    <section className="mb-10 mt-2">
                        <p className="text-sm text-gray-500 mb-2">
                            {listing.type === 'rent'
                                ? 'Monthly Rent'
                                : 'Property Price'}
                        </p>

                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-800">
                            {formatPrice(displayedPrice)}

                            {listing.type === 'rent' && (
                                <span className="text-base sm:text-lg font-normal text-gray-500">
                                    {' '}/month
                                </span>
                            )}
                        </h2>

                        {listing.offer && (
                            <p className="text-gray-500 line-through mt-2">
                                {formatPrice(listing.regularPrice)}
                            </p>
                        )}
                    </section>

                    {/* PROPERTY FEATURES */}
                    <section className="mb-10">
                        <h2 className="text-xl sm:text-2xl font-semibold text-slate-800 mb-5">
                            Property Features
                        </h2>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">

                            <div className="bg-slate-50 p-5 rounded-xl text-center border border-slate-200">
                                <p className="text-3xl">🛏️</p>
                                <p className="font-bold text-lg mt-3">
                                    {listing.bedrooms}
                                </p>
                                <p className="text-sm text-gray-500">
                                    Bedrooms
                                </p>
                            </div>

                            <div className="bg-slate-50 p-5 rounded-xl text-center border border-slate-200">
                                <p className="text-3xl">🚿</p>
                                <p className="font-bold text-lg mt-3">
                                    {listing.bathrooms}
                                </p>
                                <p className="text-sm text-gray-500">
                                    Bathrooms
                                </p>
                            </div>

                            <div className="bg-slate-50 p-5 rounded-xl text-center border border-slate-200">
                                <p className="text-3xl">🛋️</p>
                                <p className="font-bold text-lg mt-3">
                                    {listing.furnished ? 'Yes' : 'No'}
                                </p>
                                <p className="text-sm text-gray-500">
                                    Furnished
                                </p>
                            </div>

                            <div className="bg-slate-50 p-5 rounded-xl text-center border border-slate-200">
                                <p className="text-3xl">🚗</p>
                                <p className="font-bold text-lg mt-3">
                                    {listing.parking ? 'Yes' : 'No'}
                                </p>
                                <p className="text-sm text-gray-500">
                                    Parking
                                </p>
                            </div>

                        </div>
                    </section>

                    {/* DESCRIPTION */}
                    <section className="mb-10">
                        <h2 className="text-xl sm:text-2xl font-semibold text-slate-800 mb-4">
                            About This Property
                        </h2>

                        <p className="text-gray-600 leading-8 whitespace-pre-line text-base">
                            {listing.description}
                        </p>
                    </section>
                </div>

                {/* RIGHT SIDE - CONTACT OWNER */}
                <aside className="md:sticky md:top-24 md:self-start">
                    <div className="border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-lg bg-white">

                        <h2 className="text-xl font-bold text-slate-800">
                            Interested in this property?
                        </h2>

                        <p className="text-gray-500 text-sm leading-6 mt-3">
                            Contact the property owner to ask questions,
                            get more details or arrange a viewing.
                        </p>

                        {/* OWNER INFORMATION */}
                        <div className="border-t border-slate-200 mt-6 pt-5">
                            <p className="text-sm text-gray-500">
                                Property Owner
                            </p>

                            <p className="font-semibold text-slate-800 mt-1">
                                {owner?.name || 'Property Owner'}
                            </p>
                        </div>

                        {/* WHATSAPP CONTACT */}
                        {!isOwner && (
                            <div className="mt-5">
                                {validWhatsAppNumber ? (
                                    <a
                                        href={whatsappLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block w-full text-center bg-green-600 text-white p-4 rounded-xl font-semibold hover:bg-green-700 transition-colors"
                                    >
                                        💬 Chat with Owner on WhatsApp
                                    </a>
                                ) : (
                                    <p className="text-sm text-orange-700 bg-orange-50 p-4 rounded-xl">
                                        The owner has not added a valid WhatsApp number yet.
                                    </p>
                                )}
                            </div>
                        )}

                        {/* PROPERTY SUMMARY */}
                        <div className="border-t border-slate-200 mt-6 pt-5">
                            <p className="font-semibold text-slate-700 mb-2">
                                Property Summary
                            </p>

                            <p className="text-gray-500 text-sm">
                                {listing.bedrooms} bedrooms · {listing.bathrooms} bathrooms
                            </p>

                            <p className="text-gray-500 text-sm mt-2">
                                {listing.furnished ? 'Furnished' : 'Unfurnished'}
                                {' · '}
                                {listing.parking ? 'Parking available' : 'No parking'}
                            </p>
                        </div>

                        {/* OWNER CONTROLS */}
                        {isOwner && (
                            <div className="border-t border-slate-200 mt-6 pt-5 space-y-3">
                                <p className="font-semibold text-slate-700">
                                    Manage Your Property
                                </p>

                                <button
                                    onClick={() => navigate(`/update-listing/${id}`)}
                                    className="w-full bg-green-700 text-white p-3.5 rounded-xl uppercase font-semibold hover:bg-green-800 transition-colors"
                                >
                                    Edit Listing
                                </button>

                                <button
                                    onClick={handleDeleteListing}
                                    disabled={deleting}
                                    className="w-full bg-red-700 text-white p-3.5 rounded-xl uppercase font-semibold hover:bg-red-800 transition-colors disabled:opacity-60"
                                >
                                    {deleting ? 'Deleting...' : 'Delete Listing'}
                                </button>
                            </div>
                        )}

                    </div>
                </aside>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
                <p className="text-red-600 text-center my-5">
                    {error}
                </p>
            )}

        </main>
    );
}
