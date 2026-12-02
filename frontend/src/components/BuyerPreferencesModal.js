
import React, { useEffect, useState } from "react";
import preferenceServices from "../services/preferenceServices";

const PROPERTY_TYPES = [
  "APARTMENT",
  "HOUSE",
  "VILLA",
  "PLOT",
  "COMMERCIAL",
];

function BuyerPreferencesModal({ onClose }) {
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [hasPreference, setHasPreference] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchPreference = async () => {
      try {
        const response = await preferenceServices.getMyPreference();
        const preference = response.data.data;

        setPropertyTypes(preference.propertyTypes || []);
        setMinPrice(String(preference.minPrice));
        setMaxPrice(String(preference.maxPrice));
        setHasPreference(true);
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(
            err.response?.data?.message ||
              "Unable to load your preferences."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPreference();
  }, []);

  const handlePropertyTypeChange = (type) => {
    setPropertyTypes((previous) =>
      previous.includes(type)
        ? previous.filter((item) => item !== type)
        : [...previous, type]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (propertyTypes.length === 0) {
      setError("Please select at least one property type.");
      return;
    }

    if (minPrice === "" || maxPrice === "") {
      setError("Please enter both minimum and maximum budgets.");
      return;
    }

    const minimum = Number(minPrice);
    const maximum = Number(maxPrice);

    if (
      !Number.isFinite(minimum) ||
      !Number.isFinite(maximum) ||
      minimum < 0 ||
      maximum < minimum
    ) {
      setError("Please enter a valid budget range.");
      return;
    }

    const preferenceData = {
      propertyTypes,
      minPrice: minimum,
      maxPrice: maximum,
    };

    try {
      setSaving(true);

      if (hasPreference) {
        await preferenceServices.updatePreference(preferenceData);
        setSuccess("Preferences updated successfully.");
      } else {
        await preferenceServices.createPreference(preferenceData);
        setHasPreference(true);
        setSuccess("Preferences saved successfully.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your preferences."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your preferences?")) {
      return;
    }

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      await preferenceServices.deletePreference();

      setPropertyTypes([]);
      setMinPrice("");
      setMaxPrice("");
      setHasPreference(false);

      setSuccess("Preferences deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete your preferences."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="preference-modal-overlay"
      onClick={onClose}
    >
      <div
        className="preference-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="preference-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="preference-modal-close"
          onClick={onClose}
          aria-label="Close preferences"
        >
          ×
        </button>

        {loading ? (
          <div className="preference-modal-loading">
            <div className="dashboard-loader"></div>
            <p>Loading your preferences...</p>
          </div>
        ) : (
          <>
            <div className="preference-modal-heading">
              <p className="dashboard-eyebrow">BUYER WORKSPACE</p>
              <h2 id="preference-modal-title">
                My Property Preferences
              </h2>
              <p>
                Choose your preferred property types and budget.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="preference-modal-section">
                <h3>Preferred Property Types</h3>
                <p>Select one or more property types.</p>

                <div className="preference-type-grid">
                  {PROPERTY_TYPES.map((type) => (
                    <label
                      key={type}
                      className={
                        propertyTypes.includes(type)
                          ? "preference-type-option selected"
                          : "preference-type-option"
                      }
                    >
                      <input
                        type="checkbox"
                        checked={propertyTypes.includes(type)}
                        onChange={() => handlePropertyTypeChange(type)}
                      />
                      <span>
                        {type.charAt(0) + type.slice(1).toLowerCase()}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="preference-modal-section">
                <h3>Preferred Budget</h3>
                <p>Enter your budget in Indian Rupees (₹).</p>

                <div className="preference-budget-grid">
                  <div>
                    <label htmlFor="preferenceMinPrice">
                      Minimum Budget (₹)
                    </label>
                    <input
                      id="preferenceMinPrice"
                      type="number"
                      min="0"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder="e.g. 3000000"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="preferenceMaxPrice">
                      Maximum Budget (₹)
                    </label>
                    <input
                      id="preferenceMaxPrice"
                      type="number"
                      min="0"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder="e.g. 10000000"
                      required
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="preference-message error">
                  {error}
                </div>
              )}

              {success && (
                <div className="preference-message success">
                  {success}
                </div>
              )}

              <div className="preference-modal-actions">
                {hasPreference && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleDelete}
                    disabled={saving || deleting}
                  >
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving || deleting}
                >
                  {saving
                    ? "Saving..."
                    : hasPreference
                    ? "Update Preferences"
                    : "Save Preferences"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default BuyerPreferencesModal;
