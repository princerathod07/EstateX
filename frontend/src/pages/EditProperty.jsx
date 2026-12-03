import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import propertyServices from "../services/propertyServices";

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [existingImages, setExistingImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    propertyType: "APARTMENT",
    propertyConfiguration: "1 BHK",
    price: "",
    address: "",
    city: "",
    state: "",
    area: "",
    areaUnit: "SQ_FT",
    amenities: "",
  });

  // Fetch property information
  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);

        const response = await propertyServices.getPropertyById(id);
        const property = response.data.data;

        if (property.status === "SOLD") {
          setError("Sold properties cannot be edited.");
          return;
        }

        setExistingImages(property.images || []);

        setFormData({
          title: property.title || "",
          description: property.description || "",
          propertyType: property.propertyType || "APARTMENT",
          propertyConfiguration:
            property.propertyConfiguration || "Not Applicable",
          price: property.price || "",
          address: property.address || "",
          city: property.city || "",
          state: property.state || "",
          area: property.area || "",
          areaUnit: property.areaUnit || "SQ_FT",
          amenities: property.amenities?.join(", ") || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load this property."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  // Create and clean up image previews
  useEffect(() => {
    const previews = selectedImages.map((image) => ({
      name: image.name,
      url: URL.createObjectURL(image),
    }));

    setPreviewImages(previews);

    return () => {
      previews.forEach((preview) =>
        URL.revokeObjectURL(preview.url)
      );
    };
  }, [selectedImages]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const isResidential = ["APARTMENT", "HOUSE", "VILLA"].includes(
    formData.propertyType
  );

  const remainingSlots = 10 - existingImages.length;

  // Select new images
  const handleImageSelection = (event) => {
    setError("");
    setMessage("");

    const files = Array.from(event.target.files || []);

    if (existingImages.length + selectedImages.length + files.length > 10) {
      setError(
        `You can select only ${Math.max(
          0,
          remainingSlots - selectedImages.length
        )} more images. Maximum limit is 10.`
      );
      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    const invalidFile = files.find(
      (file) => !allowedTypes.includes(file.type)
    );

    if (invalidFile) {
      setError("Only JPG, JPEG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    const oversizedFile = files.find(
      (file) => file.size > 5 * 1024 * 1024
    );

    if (oversizedFile) {
      setError("Each image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedImages((previous) => [...previous, ...files]);

    event.target.value = "";
  };

  // Remove a selected image before uploading
  const removeSelectedImage = (index) => {
    setSelectedImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  // Upload selected images
  const handleImageUpload = async () => {
    if (selectedImages.length === 0) {
      setError("Please select at least one image.");
      return;
    }

    setError("");
    setMessage("");

    try {
      setUploadingImages(true);

      const response = await propertyServices.uploadPropertyImages(
        id,
        selectedImages
      );

      setExistingImages(response.data.data || []);
      setSelectedImages([]);

      setMessage("Property images uploaded successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to upload images. Please try again."
      );
    } finally {
      setUploadingImages(false);
    }
  };

  // Delete an existing image
  const handleDeleteImage = async (imageId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this image?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      setDeletingImageId(imageId);

      const response = await propertyServices.deletePropertyImage(
        id,
        imageId
      );

      setExistingImages(response.data.data || []);

      setMessage("Image deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this image."
      );
    } finally {
      setDeletingImageId(null);
    }
  };

  // Update property information
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.price ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.state.trim() ||
      !formData.area
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(formData.price) <= 0 || Number(formData.area) <= 0) {
      setError("Price and area must be greater than zero.");
      return;
    }

    if (
      isResidential &&
      formData.propertyConfiguration === "Not Applicable"
    ) {
      setError("Please select a valid property configuration.");
      return;
    }

    const propertyData = {
      ...formData,
      price: Number(formData.price),
      area: Number(formData.area),
      amenities: formData.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    if (!isResidential) {
      propertyData.propertyConfiguration = "Not Applicable";
    }

    try {
      setSubmitting(true);

      await propertyServices.updateProperty(id, propertyData);

      setMessage("Property updated successfully!");

      setTimeout(() => {
        navigate("/my-listings");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update property. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-status">
        <div className="dashboard-loader"></div>
        <p>Loading property information...</p>
      </div>
    );
  }

  if (error && !formData.title) {
    return (
      <div className="edit-property-status">
        <h2>Unable to Edit Property</h2>
        <p>{error}</p>
        <Link to="/my-listings" className="btn btn-primary">
          Back to My Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="edit-property-page">
      <div className="edit-property-header">
        <div>
          <span className="dashboard-eyebrow">OWNER WORKSPACE</span>
          <h1>Edit Property</h1>
          <p>Update your property information and images.</p>
        </div>

        <Link to="/my-listings" className="btn btn-secondary">
          Back to My Listings
        </Link>
      </div>

      {/* Image Management Section */}
      <div className="edit-property-form image-management-section">
        <div className="image-management-header">
          <div>
            <h2>Property Images</h2>
            <p>
              Manage your property photos. You can upload a maximum
              of 10 images.
            </p>
          </div>

          <span className="image-count">
            {existingImages.length}/10 Images
          </span>
        </div>

        {error && <div className="edit-property-error">{error}</div>}
        {message && (
          <div className="edit-property-success">{message}</div>
        )}

        {/* Existing Images */}
        <h3>Uploaded Images</h3>

        {existingImages.length === 0 ? (
          <p className="image-empty-message">
            No images uploaded yet.
          </p>
        ) : (
          <div className="property-image-grid">
            {existingImages.map((image) => (
              <div className="property-image-item" key={image._id}>
                <img src={image.url} alt="Property" />

                <button
                  type="button"
                  className="image-delete-button"
                  onClick={() => handleDeleteImage(image._id)}
                  disabled={
                    deletingImageId === image._id || uploadingImages
                  }
                >
                  {deletingImageId === image._id
                    ? "Deleting..."
                    : "Remove"}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Select New Images */}
        <div className="image-upload-area">
          <h3>Add New Images</h3>

          <p>
            {remainingSlots > 0
              ? `${remainingSlots} image slots remaining.`
              : "You have reached the maximum image limit."}
          </p>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageSelection}
            disabled={remainingSlots === 0 || uploadingImages}
          />

          <small>
            Supported formats: JPG, JPEG, PNG and WEBP. Maximum 5 MB
            per image.
          </small>
        </div>

        {/* Preview Selected Images */}
        {previewImages.length > 0 && (
          <div className="selected-image-section">
            <h3>Image Previews</h3>

            <div className="property-image-grid">
              {previewImages.map((preview, index) => (
                <div className="property-image-item" key={`${preview.name}-${index}`}>
                  <img src={preview.url} alt={preview.name} />

                  <button
                    type="button"
                    className="image-delete-button"
                    onClick={() => removeSelectedImage(index)}
                    disabled={uploadingImages}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-primary image-upload-button"
              onClick={handleImageUpload}
              disabled={uploadingImages}
            >
              {uploadingImages
                ? "Uploading Images..."
                : `Upload ${selectedImages.length} Images`}
            </button>
          </div>
        )}
      </div>

      {/* Property Information Form */}
      <form className="edit-property-form" onSubmit={handleSubmit}>
        <h2>Property Information</h2>

        {error && <div className="edit-property-error">{error}</div>}
        {message && (
          <div className="edit-property-success">{message}</div>
        )}

        <div className="form-group">
          <label>Property Title *</label>
          <input
            className="form-control"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Description *</label>
          <textarea
            className="form-control"
            name="description"
            minLength={20}
            value={formData.description}
            onChange={handleChange}
            rows="5"
            required
          />
        </div>

        <div className="form-group">
          <label>Property Type *</label>
          <select
            className="form-control"
            name="propertyType"
            value={formData.propertyType}
            onChange={(event) => {
              const type = event.target.value;

              setFormData((previous) => ({
                ...previous,
                propertyType: type,
                propertyConfiguration: [
                  "APARTMENT",
                  "HOUSE",
                  "VILLA",
                ].includes(type)
                  ? "1 BHK"
                  : "Not Applicable",
              }));
            }}
          >
            <option value="APARTMENT">Apartment</option>
            <option value="HOUSE">House</option>
            <option value="VILLA">Villa</option>
            <option value="PLOT">Plot</option>
            <option value="COMMERCIAL">Commercial</option>
          </select>
        </div>

        {isResidential && (
          <div className="form-group">
            <label>Property Configuration *</label>
            <select
              className="form-control"
              name="propertyConfiguration"
              value={formData.propertyConfiguration}
              onChange={handleChange}
            >
              {[
                "1 BHK",
                "2 BHK",
                "3 BHK",
                "4 BHK",
                "5+ BHK",
                "Studio",
                "1 RK",
              ].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="form-group">
          <label>Price (INR) *</label>
          <input
            className="form-control"
            type="number"
            name="price"
            min="1"
            value={formData.price}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Full Address *</label>
          <input
            className="form-control"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>City *</label>
          <input
            className="form-control"
            name="city"
            value={formData.city}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>State *</label>
          <input
            className="form-control"
            name="state"
            value={formData.state}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Area *</label>
          <input
            className="form-control"
            type="number"
            name="area"
            min="1"
            value={formData.area}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Area Unit *</label>
          <select
            className="form-control"
            name="areaUnit"
            value={formData.areaUnit}
            onChange={handleChange}
          >
            <option value="SQ_FT">Square Feet</option>
            <option value="SQ_M">Square Metres</option>
          </select>
        </div>

        <div className="form-group">
          <label>Amenities</label>
          <input
            className="form-control"
            name="amenities"
            value={formData.amenities}
            onChange={handleChange}
            placeholder="Parking, Garden, Security"
          />
          <small>Separate amenities with commas.</small>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
        >
          {submitting ? "Updating..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

export default EditProperty;
