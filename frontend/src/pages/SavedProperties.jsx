
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import favoriteServices from "../services/favoriteServices";

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
};

const SavedProperties = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await favoriteServices.getFavorites();
      setFavorites(response.data.favorites || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load saved properties."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleRemoveFavorite = async (propertyId) => {
    try {
      await favoriteServices.removeFavorite(propertyId);

      setFavorites((previous) =>
        previous.filter(
          (favorite) => favorite.property?._id !== propertyId
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to remove this property."
      );
    }
  };

  if (loading) {
    return (
      <main className="saved-properties-page">
        <p>Loading saved properties...</p>
      </main>
    );
  }

  return (
    <main className="saved-properties-page">
      <div className="saved-properties-header">
        <div>
          <h1>Saved Properties</h1>
          <p>
            All the properties you have added to your favourites.
          </p>
        </div>

        <Link to="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </div>

      {error && (
        <p className="saved-error">{error}</p>
      )}

      {favorites.length === 0 ? (
        <div className="saved-empty-state">
          <h2>No saved properties yet</h2>

          <p>
            Save properties you're interested in to find them here.
          </p>

          <Link to="/">
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="saved-properties-grid">
          {favorites.map((favorite) => {
            const property = favorite.property;

            if (!property) return null;

            const image = property.images?.[0]?.url;

            return (
              <article
                className="saved-property-card"
                key={favorite._id}
              >
                <Link to={`/property/${property._id}`}>
                  {image ? (
                    <img
                      src={image}
                      alt={property.title}
                      className="saved-property-image"
                    />
                  ) : (
                    <div className="saved-property-placeholder">
                      No image available
                    </div>
                  )}
                </Link>

                <div className="saved-property-content">
                  <div className="saved-property-top">
                    <span className="saved-property-type">
                      {property.propertyType}
                    </span>

                    {property.status === "SOLD" && (
                      <span className="saved-sold-label">
                        SOLD
                      </span>
                    )}
                  </div>

                  <h2>
                    <Link to={`/property/${property._id}`}>
                      {property.title}
                    </Link>
                  </h2>

                  <p>
                    {property.address}, {property.city},{" "}
                    {property.state}
                  </p>

                  <strong>
                    {formatPrice(property.price)}
                  </strong>

                  <div className="saved-property-actions">
                    <Link to={`/property/${property._id}`}>
                      View Details
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveFavorite(property._id)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default SavedProperties;
