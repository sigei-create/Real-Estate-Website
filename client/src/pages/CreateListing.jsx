
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CreateListing() {
  const navigate = useNavigate();
  const videoInputRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState('');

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
  const [error, setError] = useState('');

  // Handle form fields
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Handle image selection
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (selectedFiles.length > 6) {
      setError('You can upload a maximum of 6 images.');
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
      setError('Each image must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    setError('');
    setFiles(selectedFiles);
  };

  // Handle property video selection
  const handleVideoChange = (e) => {
    const selectedVideo = e.target.files?.[0];

    if (!selectedVideo) return;

    const allowedTypes = [
      'video/mp4',
      'video/quicktime',
    ];

    if (!allowedTypes.includes(selectedVideo.type)) {
      setError('Please select an MP4 or MOV video.');
      e.target.value = '';
      return;
    }

    if (selectedVideo.size > 50 * 1024 * 1024) {
      setError('Video must be 50 MB or smaller.');
      e.target.value = '';
      return;
    }

    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }

    const previewUrl = URL.createObjectURL(selectedVideo);

    setVideoFile(selectedVideo);
    setVideoPreview(previewUrl);
    setError('');
  };

  // Remove selected video
  const removeVideo = () => {
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }

    setVideoFile(null);
    setVideoPreview('');

    if (videoInputRef.current) {
      videoInputRef.current.value = '';
    }
  };

  // Upload images to Cloudinary
  const uploadImages = async () => {
    const imageUrls = [];

    for (const file of files) {
      const uploadFormData = new FormData();
      uploadFormData.append('image', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Image upload failed.');
      }

      imageUrls.push(data.imageUrl);
    }

    return imageUrls;
  };

  // Upload property video to Cloudinary
  const uploadVideo = async () => {
    if (!videoFile) return '';

    const uploadFormData = new FormData();
    uploadFormData.append('image', videoFile);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: uploadFormData,
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Video upload failed.');
    }

    return data.imageUrl;
  };

  // Submit listing
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (files.length === 0) {
      setError('Please upload at least one property image.');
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
      Number(formData.discountPrice) > Number(formData.regularPrice)
    ) {
      setError('Discount price cannot be higher than regular price.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. Upload property images
      const imageUrls = await uploadImages();

      // 2. Upload video if selected
      const videoUrl = await uploadVideo();

      // 3. Save listing to MongoDB
      const response = await fetch('/api/listing/create', {
        method: 'POST',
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
          imageUrls,
          videoUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create listing.');
      }

      // 4. Open property details
      navigate(`/listing/${data._id}`);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="p-3 max-w-5xl mx-auto">
      <h1 className="text-3xl font-semibold text-center my-7">
        Create a Listing
      </h1>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-6"
      >
        {/* LEFT SIDE: PROPERTY DETAILS */}
        <div className="flex flex-col gap-4 flex-1">
          <input
            type="text"
            placeholder="Property name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="border p-3 rounded-lg"
          />

          <textarea
            placeholder="Property description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={5}
            className="border p-3 rounded-lg"
          />

          <input
            type="text"
            placeholder="Property address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            className="border p-3 rounded-lg"
          />

          {/* RENT OR SALE */}
          <div className="flex gap-6 flex-wrap">
            <label className="flex gap-2 items-center">
              <input
                type="radio"
                name="type"
                value="rent"
                checked={formData.type === 'rent'}
                onChange={handleChange}
              />
              Rent
            </label>

            <label className="flex gap-2 items-center">
              <input
                type="radio"
                name="type"
                value="sale"
                checked={formData.type === 'sale'}
                onChange={handleChange}
              />
              Sale
            </label>
          </div>

          {/* AMENITIES */}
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

          {/* BEDROOMS AND BATHROOMS */}
          <div className="flex gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <label htmlFor="bedrooms">Bedrooms:</label>
              <input
                id="bedrooms"
                type="number"
                min="1"
                max="20"
                name="bedrooms"
                value={formData.bedrooms}
                onChange={handleChange}
                required
                className="border p-3 rounded-lg w-24"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="bathrooms">Bathrooms:</label>
              <input
                id="bathrooms"
                type="number"
                min="1"
                max="20"
                name="bathrooms"
                value={formData.bathrooms}
                onChange={handleChange}
                required
                className="border p-3 rounded-lg w-24"
              />
            </div>
          </div>

          {/* PRICES */}
          <div className="flex gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <label htmlFor="regularPrice">Price (KSh):</label>
              <input
                id="regularPrice"
                type="number"
                min="1"
                name="regularPrice"
                value={formData.regularPrice}
                onChange={handleChange}
                required
                className="border p-3 rounded-lg w-36"
              />
            </div>

            {formData.offer && (
              <div className="flex items-center gap-2">
                <label htmlFor="discountPrice">Discount (KSh):</label>
                <input
                  id="discountPrice"
                  type="number"
                  min="1"
                  name="discountPrice"
                  value={formData.discountPrice}
                  onChange={handleChange}
                  required
                  className="border p-3 rounded-lg w-36"
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: MEDIA UPLOAD */}
        <div className="flex flex-col flex-1 gap-4">

          {/* PROPERTY IMAGES */}
          <p className="font-semibold">
            Property Images:
            <span className="font-normal text-gray-600 ml-2">
              First image will be the cover image. Maximum 6.
            </span>
          </p>

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="border p-3 rounded-lg"
          />

          <p className="text-sm text-gray-500">
            Each image must be 5 MB or less.
          </p>

          {/* SELECTED IMAGES */}
          {files.length > 0 && (
            <div className="flex flex-col gap-2">
              <p>{files.length} image(s) selected:</p>

              {files.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex justify-between items-center border p-2 rounded"
                >
                  <span className="truncate">{file.name}</span>

                  <button
                    type="button"
                    onClick={() =>
                      setFiles((prev) =>
                        prev.filter((_, i) => i !== index)
                      )
                    }
                    className="text-red-600 font-semibold ml-3"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* PROPERTY VIDEO */}
          <div className="border-t pt-5 mt-2">
            <p className="font-semibold mb-2">
              Property Video (Optional)
            </p>

            <p className="text-sm text-gray-500 mb-4">
              Upload a video tour of your property.
            </p>

            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/quicktime"
              onChange={handleVideoChange}
              className="hidden"
            />

            {!videoPreview ? (
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-400 rounded-lg p-6 flex flex-col items-center gap-3 hover:bg-gray-50"
              >
                <span className="text-4xl">🎬</span>

                <span className="font-semibold text-blue-700">
                  + Add Video
                </span>

                <span className="text-sm text-gray-500">
                  MP4 or MOV · Maximum 50 MB
                </span>
              </button>
            ) : (
              <div className="border rounded-lg p-3">
                <video
                  src={videoPreview}
                  controls
                  className="w-full rounded-lg max-h-80 bg-black"
                />

                <div className="flex justify-between items-center mt-3">
                  <span className="text-sm text-green-700">
                    Video selected
                  </span>

                  <button
                    type="button"
                    onClick={removeVideo}
                    className="text-red-600 font-semibold"
                  >
                    Remove Video
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading}
            className="bg-slate-700 text-white p-3 rounded-lg uppercase hover:opacity-95 disabled:opacity-60"
          >
            {loading
              ? 'Uploading & Creating Listing...'
              : 'Create Listing'}
          </button>

          {/* ERROR MESSAGE */}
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
