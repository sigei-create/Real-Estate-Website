
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function UpdateListing() {
    const { id } = useParams();
    const navigate = useNavigate();

    // Image state
    const [files, setFiles] = useState([]);
    const [imageUrls, setImageUrls] = useState([]);
    const [newImagePreviews, setNewImagePreviews] = useState([]);
    const [replacements, setReplacements] = useState({});

    const newPreviewsRef = useRef([]);
    const replacementsRef = useRef({});

    // Video state
    const [videoUrl, setVideoUrl] = useState('');
    const [videoFile, setVideoFile] = useState(null);
    const [videoPreview, setVideoPreview] = useState('');
    const videoInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        address: '',
        regularPrice: 0,
        discountPrice: 0,
        bathrooms: 1,
        bedrooms: 1,
        furnished: false,
        parking: false,
        offer: false,
        type: 'rent',
    });

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [fetchError, setFetchError] = useState('');
    const [error, setError] = useState('');

    // Keep references current for cleanup
    useEffect(() => {
        newPreviewsRef.current = newImagePreviews;
    }, [newImagePreviews]);

    useEffect(() => {
        replacementsRef.current = replacements;
    }, [replacements]);

    // Clean up temporary preview URLs when leaving the page
    useEffect(() => {
        return () => {
            newPreviewsRef.current.forEach((url) => {
                URL.revokeObjectURL(url);
            });

            Object.values(replacementsRef.current).forEach((item) => {
                if (item?.preview) {
                    URL.revokeObjectURL(item.preview);
                }
            });
        };
    }, []);

    useEffect(() => {
        return () => {
            if (videoPreview) {
                URL.revokeObjectURL(videoPreview);
            }
        };
    }, [videoPreview]);

    // Load existing listing
    useEffect(() => {
        const fetchListing = async () => {
            try {
                setFetching(true);
                setFetchError('');

                const response = await fetch(`/api/listing/get/${id}`, {
                    credentials: 'include',
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Could not load listing.'
                    );
                }

                const listing = data.listing || data;

                setFormData({
                    name: listing.name || '',
                    description: listing.description || '',
                    address: listing.address || '',
                    regularPrice: listing.regularPrice ?? 0,
                    discountPrice: listing.discountPrice ?? 0,
                    bathrooms: listing.bathrooms ?? 1,
                    bedrooms: listing.bedrooms ?? 1,
                    furnished: listing.furnished ?? false,
                    parking: listing.parking ?? false,
                    offer: listing.offer ?? false,
                    type: listing.type || 'rent',
                });

                setImageUrls(
                    Array.isArray(listing.imageUrls)
                        ? listing.imageUrls
                        : []
                );

                setVideoUrl(listing.videoUrl || '');
            } catch (err) {
                setFetchError(
                    err.message || 'Could not load listing.'
                );
            } finally {
                setFetching(false);
            }
        };

        fetchListing();
    }, [id]);

    // Handle form inputs
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    // Add additional images
    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files || []);

        if (!selectedFiles.length) return;

        if (imageUrls.length + files.length + selectedFiles.length > 6) {
            setError('You can have a maximum of 6 images.');
            e.target.value = '';
            return;
        }

        const invalidFile = selectedFiles.find(
            (file) => !file.type.startsWith('image/')
        );

        if (invalidFile) {
            setError('Only image files are allowed.');
            e.target.value = '';
            return;
        }

        const oversizedFile = selectedFiles.find(
            (file) => file.size > 5 * 1024 * 1024
        );

        if (oversizedFile) {
            setError('Each image must be smaller than 5 MB.');
            e.target.value = '';
            return;
        }

        const previews = selectedFiles.map(
            (file) => URL.createObjectURL(file)
        );

        setFiles((prev) => [...prev, ...selectedFiles]);

        setNewImagePreviews((prev) => [
            ...prev,
            ...previews,
        ]);

        setError('');
        e.target.value = '';
    };

    // Remove a newly added image
    const removeNewImage = (index) => {
        if (newImagePreviews[index]) {
            URL.revokeObjectURL(newImagePreviews[index]);
        }

        setFiles((prev) =>
            prev.filter((_, i) => i !== index)
        );

        setNewImagePreviews((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // Replace an existing image
    const handleReplaceImage = (e, imageUrl) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Only image files are allowed.');
            e.target.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Image must be smaller than 5 MB.');
            e.target.value = '';
            return;
        }

        const preview = URL.createObjectURL(file);

        setReplacements((prev) => {
            if (prev[imageUrl]?.preview) {
                URL.revokeObjectURL(prev[imageUrl].preview);
            }

            return {
                ...prev,
                [imageUrl]: {
                    file,
                    preview,
                },
            };
        });

        setError('');
        e.target.value = '';
    };

    // Cancel image replacement
    const cancelReplacement = (imageUrl) => {
        setReplacements((prev) => {
            const updated = { ...prev };

            if (updated[imageUrl]?.preview) {
                URL.revokeObjectURL(updated[imageUrl].preview);
            }

            delete updated[imageUrl];

            return updated;
        });
    };

    // Remove an existing image
    const removeImage = (imageUrl) => {
        if (replacements[imageUrl]?.preview) {
            URL.revokeObjectURL(replacements[imageUrl].preview);
        }

        setImageUrls((prev) =>
            prev.filter((url) => url !== imageUrl)
        );

        setReplacements((prev) => {
            const updated = { ...prev };
            delete updated[imageUrl];
            return updated;
        });

        setError('');
    };

    // Handle video selection or replacement
    const handleVideoChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            'video/mp4',
            'video/quicktime',
        ];

        if (!allowedTypes.includes(file.type)) {
            setError('Only MP4 and MOV videos are allowed.');
            e.target.value = '';
            return;
        }

        if (file.size > 50 * 1024 * 1024) {
            setError('Video must be smaller than 50 MB.');
            e.target.value = '';
            return;
        }

        setError('');
        setVideoFile(file);
        setVideoPreview(URL.createObjectURL(file));

        e.target.value = '';
    };

    // Remove existing or selected video
    const removeVideo = () => {
        setVideoFile(null);
        setVideoUrl('');
        setVideoPreview('');

        if (videoInputRef.current) {
            videoInputRef.current.value = '';
        }

        setError('');
    };

    // Upload one image or video to Cloudinary
    const uploadSingleFile = async (file) => {
        const uploadFormData = new FormData();

        uploadFormData.append('image', file);

        const response = await fetch('/api/upload', {
            method: 'POST',
            body: uploadFormData,
            credentials: 'include',
        });

        const data = await response.json();
        console.log("LISTING RETURNED BY SERVER:", data);

        if (!response.ok || !data.imageUrl) {
            throw new Error(
                data.message || `Failed to upload ${file.name}.`
            );
        }

        return data.imageUrl;
    };

    // Upload newly added images
    const uploadImages = async () => {
        return Promise.all(
            files.map((file) => uploadSingleFile(file))
        );
    };

    // Submit updated listing
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (imageUrls.length + files.length === 0) {
            setError(
                'Please keep or upload at least one property image.'
            );
            return;
        }

        if (imageUrls.length + files.length > 6) {
            setError('You can have a maximum of 6 images.');
            return;
        }

        if (Number(formData.regularPrice) <= 0) {
            setError('Regular price must be greater than zero.');
            return;
        }

        if (
            formData.offer &&
            Number(formData.discountPrice) <= 0
        ) {
            setError('Please enter a valid discount price.');
            return;
        }

        if (
            formData.offer &&
            Number(formData.discountPrice) >
                Number(formData.regularPrice)
        ) {
            setError(
                'Discount price cannot be higher than regular price.'
            );
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Upload additional images
            const uploadedUrls = files.length > 0
                ? await uploadImages()
                : [];

            // Upload replacement images
            const replacementEntries = await Promise.all(
                Object.entries(replacements).map(
                    async ([oldUrl, replacement]) => {
                        const newUrl = await uploadSingleFile(
                            replacement.file
                        );

                        return [oldUrl, newUrl];
                    }
                )
            );

            const replacementMap = Object.fromEntries(
                replacementEntries
            );

            // Build final image list
            const finalImageUrls = [
                ...imageUrls.map(
                    (url) => replacementMap[url] || url
                ),
                ...uploadedUrls,
            ];

            // Upload new or replacement video
            const finalVideoUrl = videoFile
                ? await uploadSingleFile(videoFile)
                : videoUrl;
                console.log("IMAGE URLS BEING SAVED:", finalImageUrls);

            // Update listing in MongoDB
            const response = await fetch(
                `/api/listing/update/${id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        ...formData,
                        regularPrice: Number(formData.regularPrice),
                        discountPrice: formData.offer
                            ? Number(formData.discountPrice)
                            : Number(formData.regularPrice),
                        bedrooms: Number(formData.bedrooms),
                        bathrooms: Number(formData.bathrooms),
                        imageUrls: finalImageUrls,
                        videoUrl: finalVideoUrl,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to update listing.'
                );
            }

            navigate(`/listing/${id}`);
        } catch (err) {
            console.error('Update listing error:', err);

            setError(
                err.message || 'Something went wrong.'
            );
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <p className="text-center my-7">
                Loading listing...
            </p>
        );
    }

    if (fetchError) {
        return (
            <p className="text-center text-red-600 my-10">
                {fetchError}
            </p>
        );
    }

    return (
        <main className="p-3 sm:p-5 max-w-5xl mx-auto">
            <h1 className="text-2xl sm:text-3xl font-semibold text-center my-7">
                Update Listing
            </h1>

            <form
                onSubmit={handleSubmit}
                className="flex flex-col lg:flex-row gap-6"
            >
                {/* PROPERTY DETAILS */}
                <div className="flex flex-col gap-4 flex-1 min-w-0">
                    <input
                        name="name"
                        placeholder="Property name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="border p-3 rounded-lg w-full"
                    />

                    <textarea
                        name="description"
                        placeholder="Property description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="border p-3 rounded-lg w-full"
                    />

                    <input
                        name="address"
                        placeholder="Property address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        className="border p-3 rounded-lg w-full"
                    />

                    <div className="flex gap-6 flex-wrap">
                        {['rent', 'sale'].map((option) => (
                            <label
                                key={option}
                                className="flex gap-2 items-center"
                            >
                                <input
                                    type="radio"
                                    name="type"
                                    value={option}
                                    checked={formData.type === option}
                                    onChange={handleChange}
                                />
                                {option === 'rent' ? 'Rent' : 'Sale'}
                            </label>
                        ))}
                    </div>

                    <div className="flex gap-6 flex-wrap">
                        <label className="flex gap-2 items-center">
                            <input
                                type="checkbox"
                                name="parking"
                                checked={formData.parking}
                                onChange={handleChange}
                            />
                            Parking
                        </label>

                        <label className="flex gap-2 items-center">
                            <input
                                type="checkbox"
                                name="furnished"
                                checked={formData.furnished}
                                onChange={handleChange}
                            />
                            Furnished
                        </label>

                        <label className="flex gap-2 items-center">
                            <input
                                type="checkbox"
                                name="offer"
                                checked={formData.offer}
                                onChange={handleChange}
                            />
                            Special offer
                        </label>
                    </div>

                    <div className="flex gap-4 flex-wrap">
                        <label>
                            Bedrooms:
                            <input
                                type="number"
                                min="1"
                                max="20"
                                name="bedrooms"
                                value={formData.bedrooms}
                                onChange={handleChange}
                                required
                                className="border p-3 rounded-lg w-24 ml-2"
                            />
                        </label>

                        <label>
                            Bathrooms:
                            <input
                                type="number"
                                min="1"
                                max="20"
                                name="bathrooms"
                                value={formData.bathrooms}
                                onChange={handleChange}
                                required
                                className="border p-3 rounded-lg w-24 ml-2"
                            />
                        </label>
                    </div>

                    <div className="flex gap-4 flex-wrap">
                        <label>
                            Price (KSh):
                            <input
                                type="number"
                                min="1"
                                name="regularPrice"
                                value={formData.regularPrice}
                                onChange={handleChange}
                                required
                                className="border p-3 rounded-lg w-36 ml-2"
                            />
                        </label>

                        {formData.offer && (
                            <label>
                                Discount (KSh):
                                <input
                                    type="number"
                                    min="1"
                                    name="discountPrice"
                                    value={formData.discountPrice}
                                    onChange={handleChange}
                                    required
                                    className="border p-3 rounded-lg w-36 ml-2"
                                />
                            </label>
                        )}
                    </div>
                </div>

                {/* IMAGES AND VIDEO */}
                <div className="flex flex-col flex-1 min-w-0 gap-4">
                    <p className="font-semibold">
                        Property Images (maximum 6):
                    </p>

                    {/* Existing images */}
                    <div className="flex flex-col gap-3">
                        {imageUrls.map((url, index) => (
                            <div
                                key={url}
                                className="flex flex-wrap items-center gap-3 border p-3 rounded-lg"
                            >
                                <img
                                    src={
                                        replacements[url]?.preview || url
                                    }
                                    alt={`Property ${index + 1}`}
                                    className="w-24 h-20 object-cover rounded"
                                />

                                <div className="flex flex-col gap-2">
                                    <label className="text-blue-600 font-semibold cursor-pointer">
                                        Replace
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) =>
                                                handleReplaceImage(e, url)
                                            }
                                        />
                                    </label>

                                    <button
                                        type="button"
                                        onClick={() => removeImage(url)}
                                        className="text-red-600 font-semibold text-left"
                                    >
                                        Remove
                                    </button>
                                </div>

                                {replacements[url] && (
                                    <div className="text-sm text-green-700 min-w-0">
                                        <p>Replacement selected:</p>

                                        <p className="truncate max-w-40">
                                            {replacements[url].file.name}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                cancelReplacement(url)
                                            }
                                            className="text-red-600 font-semibold"
                                        >
                                            Cancel replacement
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Newly added images with previews */}
                    {files.map((file, index) => (
                        <div
                            key={`${file.name}-${index}`}
                            className="flex flex-wrap items-center gap-3 border p-3 rounded-lg"
                        >
                            <img
                                src={newImagePreviews[index]}
                                alt={`New property image ${index + 1}`}
                                className="w-24 h-20 object-cover rounded"
                            />

                            <div className="flex flex-col gap-2 min-w-0">
                                <span className="text-sm font-medium truncate max-w-40">
                                    {file.name}
                                </span>

                                <span className="text-sm text-green-700">
                                    New image selected
                                </span>

                                <button
                                    type="button"
                                    onClick={() => removeNewImage(index)}
                                    className="text-red-600 font-semibold text-left"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}

                    {/* Add image button */}
                    <label
                        htmlFor="propertyImages"
                        className="bg-green-700 text-white p-3 rounded-lg text-center cursor-pointer hover:bg-green-800 font-semibold"
                    >
                        + Add Image
                    </label>

                    <input
                        id="propertyImages"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileChange}
                        className="hidden"
                    />

                    {/* VIDEO MANAGEMENT */}
                    <div className="border-t pt-5 mt-3">
                        <p className="font-semibold mb-3">
                            Property Video (optional):
                        </p>

                        {(videoPreview || videoUrl) && (
                            <div className="mb-4">
                                <video
                                    src={videoPreview || videoUrl}
                                    controls
                                    playsInline
                                    preload="metadata"
                                    className="w-full max-h-64 rounded-xl bg-black"
                                />

                                <button
                                    type="button"
                                    onClick={removeVideo}
                                    className="mt-3 text-red-600 font-semibold"
                                >
                                    Remove Video
                                </button>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() =>
                                videoInputRef.current?.click()
                            }
                            className="w-full bg-blue-700 text-white p-3 rounded-lg font-semibold hover:bg-blue-800"
                        >
                            {videoPreview || videoUrl
                                ? 'Replace Video'
                                : '+ Add Video'}
                        </button>

                        <input
                            ref={videoInputRef}
                            type="file"
                            accept="video/mp4,video/quicktime"
                            onChange={handleVideoChange}
                            className="hidden"
                        />

                        <p className="text-xs text-gray-500 mt-2">
                            MP4 or MOV only. Maximum size: 50 MB.
                        </p>
                    </div>

                    {/* Update button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-slate-700 text-white p-3 rounded-lg uppercase hover:opacity-95 disabled:opacity-60"
                    >
                        {loading ? 'Updating...' : 'Update Listing'}
                    </button>

                    {error && (
                        <p className="text-red-600 text-center font-medium">
                            {error}
                        </p>
                    )}
                </div>
            </form>
        </main>
    );
}
