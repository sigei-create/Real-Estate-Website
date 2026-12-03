
import { useSelector, useDispatch } from "react-redux";
import { useRef, useState, useEffect } from "react";
import { updateUserSuccess } from "../redux/user/userSlice.js";

export default function Profile() {
  const { currentUser } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [savedAvatar, setSavedAvatar] = useState(currentUser?.avatar || "");
  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [password, setPassword] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setUploadError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 2 * 1024 * 1024) {
      setUploadError("Image must be smaller than 2MB.");
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
    setUploadError("");
    setSuccessMessage("");

    const previewURL = URL.createObjectURL(selectedFile);
    setImagePreview(previewURL);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!currentUser?._id) {
      setUploadError("Please sign in before updating your profile.");
      return;
    }

    if (
      !file &&
      !name.trim() &&
      !email.trim() &&
      !phone.trim() &&
      !password
    ) {
      setUploadError("Please provide information to update.");
      return;
    }

    try {
      setLoading(true);
      setUploadError("");
      setSuccessMessage("");

      const formData = new FormData();

      if (file) {
        formData.append("avatar", file);
      }

      formData.append("name", name);
      formData.append("email", email);
      formData.append("phone", phone.trim());

      if (password.trim()) {
        formData.append("password", password);
      }

      const response = await fetch(
        `/api/users/update/${currentUser._id}`,
        {
          method: "PUT",
          credentials: "include",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed.");
      }

      setSavedAvatar(data.avatar || "");
      setName(data.name || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");

      dispatch(updateUserSuccess(data));

      setPassword("");
      setFile(null);
      setImagePreview(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccessMessage("Your profile was updated successfully!");

    } catch (error) {
      setUploadError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const initials = (name || "User").charAt(0).toUpperCase();

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-3xl font-bold text-center my-7 uppercase tracking-wide text-slate-800">
        My Profile
      </h1>

      <form
        className="flex flex-col gap-4"
        onSubmit={handleUpdateProfile}
      >
        <input
          type="file"
          ref={fileInputRef}
          hidden
          accept="image/*"
          onChange={handleImageChange}
        />

        {/* Profile picture */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="relative h-28 w-28 rounded-full mx-auto cursor-pointer overflow-hidden border-4 border-slate-300 shadow-md bg-slate-700"
        >
          <div className="h-full w-full text-white flex items-center justify-center text-4xl font-bold">
            {initials}
          </div>

          {(imagePreview || savedAvatar) && (
            <img
              src={imagePreview || savedAvatar}
              alt="Profile"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </button>

        <p className="text-center text-sm text-slate-500">
          Click your picture to change avatar
        </p>

        {file && (
          <p className="text-center text-sm text-green-600">
            Selected: {file.name}
          </p>
        )}

        {uploadError && (
          <p className="text-center text-sm text-red-600">
            {uploadError}
          </p>
        )}

        {successMessage && (
          <p className="text-center text-sm text-green-600">
            {successMessage}
          </p>
        )}

        {/* Username */}
        <input
          type="text"
          placeholder="Username"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Email */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Phone number */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            WhatsApp / Phone Number
          </label>

          <input
            type="tel"
            placeholder="+254712345678"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <p className="text-xs text-gray-500 mt-2">
            Include your country code, for example +254.
          </p>
        </div>

        {/* Password */}
        <input
          type="password"
          placeholder="New Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Update button */}
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white p-3 rounded-lg uppercase font-semibold hover:bg-blue-700 transition duration-300 disabled:opacity-60"
        >
          {loading ? "Updating..." : "Update Profile"}
        </button>
      </form>
    </div>
  );
}
