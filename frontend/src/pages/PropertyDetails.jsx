import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import propertyServices from "../services/propertyServices";

function PropertyDetails() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await propertyServices.getPropertyById(id);
        setProperty(response.data.data);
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

        <div className="property-details-image">
          Property Images Coming Soon
        </div>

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
