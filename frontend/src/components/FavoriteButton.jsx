import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import favoriteServices from "../services/favoriteServices";
import {Star} from "lucide-react";

const FavoriteButton = ({
  propertyId,
  initialIsFavorite = false,
  onFavoriteChange,
}) => {
  const navigate = useNavigate();

  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Check whether this property is already saved.
  useEffect(() => {
    let isMounted = true;

    const checkFavoriteStatus = async () => {
      const token = sessionStorage.getItem("estatex_token");

      if (!token) {
        setIsFavorite(false);
        return;
      }

      try {
        const response = await favoriteServices.getFavorites();

        const favorites = response.data.favorites || [];

        const isSaved = favorites.some(
          (favorite) =>
            favorite.property?._id === propertyId
        );

        if (isMounted) {
          setIsFavorite(isSaved);
        }
      } catch (err) {
        console.error(
          "Unable to check favourite status:",
          err.message
        );
      }
    };

    checkFavoriteStatus();

    return () => {
      isMounted = false;
    };
  }, [propertyId]);

  const handleToggleFavorite = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    const token = sessionStorage.getItem("estatex_token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      if (isFavorite) {
        await favoriteServices.removeFavorite(propertyId);

        setIsFavorite(false);
        onFavoriteChange?.(propertyId, false);
      } else {
        await favoriteServices.addFavorite(propertyId);

        setIsFavorite(true);
        onFavoriteChange?.(propertyId, true);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update favourites."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="favorite-button-wrapper">
      <button
        type="button"
        className={`favorite-button ${
          isFavorite ? "is-favorite" : ""
        }`}
        onClick={handleToggleFavorite}
        disabled={loading}
        aria-label={
          isFavorite
            ? "Remove from favourites"
            : "Add to favourites"
        }
        title={
          isFavorite
            ? "Remove from favourites"
            : "Add to favourites"
        }
      >
        {loading ? "..." : <Star size={18} fill={isFavorite ? "currentColor" : "none"} />}
      </button>

      {error && (
        <span className="favorite-error">
          {error}
        </span>
      )}
    </div>
  );
};

export default FavoriteButton;