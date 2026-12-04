
import React, { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/authContext";
import InquiryForm from "../components/InquiryForm";
import propertyServices from "../services/propertyServices";

function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showInquiryForm, setShowInquiryForm] = useState(false);

  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportMessage, setReportMessage] = useState("");
  const [reportError, setReportError] = useState("");

const handleReportProperty = async (event) => {
  event.preventDefault();

  try {
    setReportLoading(true);
    setReportError("");
    setReportMessage("");

    await propertyServices.reportProperty(property._id, {
      reason: reportReason,
      description: reportDescription,
    });

    setReportMessage("Property reported successfully.");
    setReportReason("");
    setReportDescription("");
    setShowReportForm(false);
  } catch (error) {
    setReportError(
      error.response?.data?.message ||
        "Unable to submit your report."
    );
  } finally {
    setReportLoading(false);
  }
};

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await propertyServices.getPropertyById(id);

        const propertyData = response.data.data;

        setProperty(propertyData);

        try {
          const existingViewed = JSON.parse(
            localStorage.getItem("estatex_recently_viewed") || "[]"
          );

          const viewedProperty = {
            _id: propertyData._id,
            title: propertyData.title,
            city: propertyData.city,
            state: propertyData.state,
            price: propertyData.price,
            propertyType: propertyData.propertyType,
            image: propertyData.images?.[0]?.url || "",
          };

          const updatedViewed = [
            viewedProperty,
            ...existingViewed.filter(
              (item) => item._id !== propertyData._id
            ),
          ].slice(0, 3);

          localStorage.setItem(
            "estatex_recently_viewed",
            JSON.stringify(updatedViewed)
          );
        } catch (storageError) {
          console.error("Unable to save recently viewed property:", storageError);
        }
        setActiveImageIndex(0);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load property details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const images = property?.images || [];
  const hasImages = images.length > 0;

  const nextImage = () => {
    setActiveImageIndex((previous) =>
      previous === images.length - 1 ? 0 : previous + 1
    );
  };

  const previousImage = () => {
    setActiveImageIndex((previous) =>
      previous === 0 ? images.length - 1 : previous - 1
    );
  };

  const handleContactOwner = () => {
    const token = sessionStorage.getItem("estatex_token");

    if (!token) {
      navigate("/login");
      return;
    }

    setShowInquiryForm(true);
  };

  // Loading state
  if (loading) {
    return (
      <div className="property-details-status">
        <div className="dashboard-loader"></div>
        <p>Loading property details...</p>
      </div>
    );
  }

  // Error state
  if (error || !property) {
    return (
      <div className="property-details-status">
        <h2>Property Not Found</h2>
        <p>{error || "This property may no longer be available."}</p>

        <Link to="/" className="btn btn-primary">
          Back to Homepage
        </Link>
      </div>
    );
  }

  const isOwner =
    user &&
    property.owner?._id &&
    user._id &&
    property.owner._id.toString() === user._id.toString();

  const canContactOwner =
    property.status === "AVAILABLE" &&
    user?.role === "USER" &&
    !isOwner;

  return (
    <div className="property-details-page">
      {/* Navigation */}
      <nav className="site-nav">
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
        </div>
      </nav>

      <main className="property-details-container">
        <Link to="/" className="property-back-link">
          ← Back to Properties
        </Link>

        {/* Property Image Gallery */}
        <section className="property-gallery">
          <div className="property-gallery-main">
            {hasImages ? (
              <>
                <img
                  src={images[activeImageIndex].url}
                  alt={`${property.title} - Image ${
                    activeImageIndex + 1
                  }`}
                  className="property-gallery-main-image"
                />

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="gallery-nav-button gallery-prev"
                      onClick={previousImage}
                      aria-label="Previous image"
                    >
                      &#10094;
                    </button>

                    <button
                      type="button"
                      className="gallery-nav-button gallery-next"
                      onClick={nextImage}
                      aria-label="Next image"
                    >
                      &#10095;
                    </button>
                  </>
                )}

                <span className="gallery-image-counter">
                  {activeImageIndex + 1} / {images.length}
                </span>
              </>
            ) : (
              <div className="property-gallery-empty">
                <span className="gallery-empty-icon">⌂</span>
                <h3>No Property Images Available</h3>
                <p>
                  Images for this property have not been uploaded yet.
                </p>
              </div>
            )}
          </div>

          {/* Image Thumbnails */}
          {images.length > 1 && (
            <div className="property-gallery-thumbnails">
              {images.map((image, index) => (
                <button
                  type="button"
                  key={image._id || index}
                  className={`property-gallery-thumbnail ${
                    activeImageIndex === index ? "active" : ""
                  }`}
                  onClick={() => setActiveImageIndex(index)}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={activeImageIndex === index}
                >
                  <img
                    src={image.url}
                    alt={`Property thumbnail ${index + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Property Information */}
        <section className="property-details-content">
          <div className="property-details-main">
            <span className="property-type">
              {property.propertyType}
            </span>

            <h1>{property.title}</h1>

            <p className="property-location">
              {property.address}, {property.city}, {property.state}
            </p>

            <h2 className="property-details-price">
              {formatPrice(property.price)}
            </h2>

            <div className="property-details-grid">
              <div>
                <span>Configuration</span>
                <strong>{property.propertyConfiguration}</strong>
              </div>

              <div>
                <span>Area</span>
                <strong>
                  {property.area}{" "}
                  {property.areaUnit === "SQ_FT"
                    ? "sq. ft."
                    : "sq. m."}
                </strong>
              </div>

              <div>
                <span>Property Type</span>
                <strong>{property.propertyType}</strong>
              </div>

              <div>
                <span>Listing Status</span>
                <strong>{property.status}</strong>
              </div>
            </div>

            {/* Description */}
            <div className="property-description-section">
              <h2>About This Property</h2>
              <p>{property.description}</p>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="property-amenities-section">
                <h2>Amenities</h2>

                <div className="property-amenities">
                  {property.amenities.map((amenity, index) => (
                    <span key={index}>{amenity}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Property Owner */}
          <aside className="property-owner-card">
            <h3>Property Owner</h3>

            <p className="property-owner-name">
              {property.owner?.name || "Owner"}
            </p>

            <p className="property-owner-email">
              {property.owner?.email || "Contact details unavailable"}
            </p>

            <p className="property-owner-note">
              Interested in this property? Contact the owner to learn
              more.
            </p>

            {/* Sold Property */}
            {property.status === "SOLD" && (
              <button
                type="button"
                className="btn btn-secondary"
                disabled
              >
                Property Sold
              </button>
            )}

            {/* Owner Viewing Own Property */}
            {isOwner && property.status === "AVAILABLE" && (
              <button
                type="button"
                className="btn btn-secondary"
                disabled
              >
                Your Listing
              </button>
            )}

            {/* Buyer Contact Owner */}
            {canContactOwner && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleContactOwner}
              >
                Contact Owner
              </button>
            )}

            {/* Logged-out guest */}
            {property.status === "AVAILABLE" && !user && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleContactOwner}
            >
              Sign In to Contact Owner
            </button>
          )}

          {/* Admin / non-USER account */}
          {property.status === "AVAILABLE" && user && user.role !== "USER" && (
            <button type="button" className="btn btn-secondary" disabled>
              Admin View Only
            </button>
          )}
          {property.status === "AVAILABLE" &&
          user?.role === "USER" &&
          !isOwner && (
            <div className="property-report-section">
              {!showReportForm ? (
                <button
                  type="button"
                  className="property-report-button"
                  onClick={() => {
                    setReportError("");
                    setReportMessage("");
                    setShowReportForm(true);
                  }}
                >
                  Report this property
                </button>
              ) : (
                <form
                  className="property-report-form"
                  onSubmit={handleReportProperty}
                >
                  <h3>Report Property</h3>

                  <label htmlFor="reportReason">
                    Reason for reporting
                  </label>

                  <select
                    id="reportReason"
                    value={reportReason}
                    onChange={(event) =>
                      setReportReason(event.target.value)
                    }
                    required
                  >
                    <option value="">Select a reason</option>
                    <option value="FAKE_LISTING">Fake listing</option>
                    <option value="MISLEADING_INFORMATION">
                      Misleading information
                    </option>
                    <option value="DUPLICATE_LISTING">
                      Duplicate listing
                    </option>
                    <option value="SUSPICIOUS_ACTIVITY">
                      Suspicious activity
                    </option>
                    <option value="INAPPROPRIATE_CONTENT">
                      Inappropriate content
                    </option>
                    <option value="OTHER">Other</option>
                  </select>

                  <label htmlFor="reportDescription">
                    Additional details (optional)
                  </label>

                  <textarea
                    id="reportDescription"
                    value={reportDescription}
                    onChange={(event) =>
                      setReportDescription(event.target.value)
                    }
                    placeholder="Explain the issue..."
                    maxLength={1000}
                    rows={4}
                  />

                  {reportError && (
                    <p className="property-report-error">
                      {reportError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={reportLoading}
                  >
                    {reportLoading ? "Submitting..." : "Submit Report"}
                  </button>

                  <button
                    type="button"
                    className="property-report-cancel"
                    onClick={() => setShowReportForm(false)}
                  >
                    Cancel
                  </button>
                </form>
              )}

              {reportMessage && (
                <p className="property-report-success">
                  {reportMessage}
                </p>
              )}
            </div>
          )}
          </aside>
        </section>
      </main>

      {/* Inquiry Form Modal */}
      {showInquiryForm && (
        <InquiryForm
          property={property}
          onClose={() => setShowInquiryForm(false)}
        />
      )}
    </div>
  );
}

export default PropertyDetails;
