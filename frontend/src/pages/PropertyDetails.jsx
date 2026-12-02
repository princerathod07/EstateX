import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import propertyServices from "../services/propertyServices";

function PropertyDetails() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await propertyServices.getPropertyById(id);
        setProperty(response.data.data);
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

  if (loading) {
    return (
      <div className="property-details-status">
        <div className="dashboard-loader"></div>
        <p>Loading property details...</p>
      </div>
    );
  }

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

  return (
    <div className="property-details-page">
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
                <p>Images for this property have not been uploaded yet.</p>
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

            <div className="property-description-section">
              <h2>About This Property</h2>
              <p>{property.description}</p>
            </div>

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

            <button
              className="btn btn-primary"
              disabled
              title="Inquiry functionality will be added in Module 13"
            >
              Contact Owner (Coming Soon)
            </button>
          </aside>
        </section>
      </main>
    </div>
  );
}

export default PropertyDetails;
