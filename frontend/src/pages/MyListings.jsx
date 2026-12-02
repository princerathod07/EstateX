
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import propertyServices from "../services/propertyServices";
import AddProperty from "./AddProperty";

function MyListings() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showAddProperty, setShowAddProperty] = useState(false);

  const fetchMyListings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await propertyServices.getMyListings();
      setProperties(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your property listings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, []);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleDelete = async (propertyId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this property listing?"
    );

    if (!confirmed) return;

    try {
      await propertyServices.deleteProperty(propertyId);

      setProperties((previousProperties) =>
        previousProperties.filter(
          (property) => property._id !== propertyId
        )
      );

      setMessage("Property listing deleted successfully.");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to delete property."
      );
    }
  };

  const handlePropertyAdded = async () => {
    setShowAddProperty(false);
    setMessage("Property listed successfully!");
    await fetchMyListings();
    setTimeout(() => setMessage(""), 3000);
  };

  if (loading) {
    return (
      <div className="dashboard-status">
        <div className="dashboard-loader"></div>
        <p>Loading your property listings...</p>
      </div>
    );
  }

  return (
    <div className="my-listings-page">
      <div className="my-listings-header">
        <div>
          <span className="dashboard-eyebrow">OWNER WORKSPACE</span>
          <h1>My Property Listings</h1>
          <p>
            Manage and track the properties you have listed on EstateX.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowAddProperty(true)}
        >
          + Add Property
        </button>
      </div>

      {message && (
        <div className="my-listings-message">{message}</div>
      )}

      {error && (
        <div className="my-listings-error">
          {error}
          <button onClick={fetchMyListings}>Try Again</button>
        </div>
      )}

      {!error && properties.length === 0 && (
        <div className="my-listings-empty">
          <h2>No Properties Listed Yet</h2>
          <p>
            You haven't listed any properties. Start by adding your
            first property to EstateX.
          </p>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowAddProperty(true)}
          >
            Add Your First Property
          </button>
        </div>
      )}

      {!error && properties.length > 0 && (
        <>
          <div className="my-listings-summary">
            <div>
              <span>Total Listings</span>
              <strong>{properties.length}</strong>
            </div>

            <div>
              <span>Available</span>
              <strong>
                {properties.filter((p) => p.status === "AVAILABLE").length}
              </strong>
            </div>

            <div>
              <span>Sold</span>
              <strong>
                {properties.filter((p) => p.status === "SOLD").length}
              </strong>
            </div>
          </div>

          <div className="my-listings-grid">
            {properties.map((property) => (
              <div className="my-listing-card" key={property._id}>
                <div className="my-listing-image">
                  {property.images && property.images.length > 0 ? (
                    <img
                      src={property.images[0].url}
                      alt={property.title}
                      className="my-listing-card-image"
                      loading="lazy"
                    />
                  ) : (
                    <span className="my-listing-image-placeholder">
                      Property Image
                    </span>
                  )}

                  <span
                    className={`listing-status ${
                      property.status === "SOLD"
                        ? "sold"
                        : "available"
                    }`}
                  >
                    {property.status}
                  </span>
                </div>

                <div className="my-listing-content">
                  <span className="property-type">
                    {property.propertyType}
                  </span>

                  <h3>{property.title}</h3>

                  <p className="property-location">
                    {property.city}, {property.state}
                  </p>

                  <h2>{formatPrice(property.price)}</h2>

                  <div className="my-listing-details">
                    <span>{property.propertyConfiguration}</span>
                    <span>
                      {property.area}{" "}
                      {property.areaUnit === "SQ_FT"
                        ? "sq. ft."
                        : "sq. m."}
                    </span>
                  </div>

                  <div className="my-listing-actions">
                    <Link
                      to={`/property/${property._id}`}
                      className="btn btn-secondary"
                    >
                      View
                    </Link>

                    {property.status === "AVAILABLE" && (
                      <>
                        <Link
                          to={`/edit-property/${property._id}`}
                          className="btn btn-primary"
                        >
                          Edit
                        </Link>

                        <button
                          className="btn btn-delete"
                          onClick={() => handleDelete(property._id)}
                        >
                          Delete
                        </button>
                      </>
                    )}

                    {property.status === "SOLD" && (
                      <span className="sold-readonly">
                        Read Only
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {showAddProperty && (
        <div
          className="auth-modal-overlay"
          onClick={() => setShowAddProperty(false)}
        >
          <div
            className="add-property-modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            <AddProperty
              modal
              onClose={() => setShowAddProperty(false)}
              onSuccess={handlePropertyAdded}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default MyListings;
