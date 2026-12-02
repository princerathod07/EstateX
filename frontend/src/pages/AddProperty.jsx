
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import propertyServices from "../services/propertyServices";

const initialForm = {
  title: "",
  description: "",
  propertyType: "APARTMENT",
  price: "",
  address: "",
  city: "",
  state: "",
  propertyConfiguration: "1 BHK",
  area: "",
  areaUnit: "SQ_FT",
  amenities: "",
};

function AddProperty({ modal = false, onClose, onSuccess }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isResidential = ["APARTMENT", "HOUSE", "VILLA"].includes(
    formData.propertyType
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "propertyType" &&
      ["PLOT", "COMMERCIAL"].includes(value)
        ? { propertyConfiguration: "Not Applicable" }
        : name === "propertyType"
        ? { propertyConfiguration: "1 BHK" }
        : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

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

    if (
      Number(formData.price) <= 0 ||
      Number(formData.area) <= 0
    ) {
      setError("Price and area must be greater than zero.");
      return;
    }

    const propertyData = {
      ...formData,
      price: Number(formData.price),
      area: Number(formData.area),
      propertyConfiguration: isResidential
        ? formData.propertyConfiguration
        : "Not Applicable",
      amenities: formData.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      setLoading(true);

      await propertyServices.createProperty(propertyData);

      if (modal) {
        onClose?.();
        onSuccess?.();
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create property. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const propertyForm = (
    <div className="add-property-modal-content">
      {modal && (
        <button
          type="button"
          className="auth-modal-close"
          onClick={onClose}
          aria-label="Close property form"
        >
          ×
        </button>
      )}

      <h1>List Your Property</h1>
      <p>Provide the details of your property for sale.</p>

      {error && (
        <div className="dashboard-status add-property-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Property Title *</label>
          <input
            className="form-control"
            type="text"
            name="title"
            placeholder="e.g. Luxury 2 BHK Apartment"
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
            placeholder="Describe your property..."
            value={formData.description}
            onChange={handleChange}
            rows="4"
            required
          />
        </div>

        <div className="form-group">
          <label>Property Type *</label>
          <select
            className="form-control"
            name="propertyType"
            value={formData.propertyType}
            onChange={handleChange}
            required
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
              required
            >
              <option value="1 BHK">1 BHK</option>
              <option value="2 BHK">2 BHK</option>
              <option value="3 BHK">3 BHK</option>
              <option value="4 BHK">4 BHK</option>
              <option value="5+ BHK">5+ BHK</option>
              <option value="Studio">Studio</option>
              <option value="1 RK">1 RK</option>
            </select>
          </div>
        )}

        <div className="form-group">
          <label>Selling Price (INR) *</label>
          <input
            className="form-control"
            type="number"
            name="price"
            placeholder="e.g. 7500000"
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
            type="text"
            name="address"
            placeholder="Enter property address"
            value={formData.address}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>City *</label>
          <input
            className="form-control"
            type="text"
            name="city"
            placeholder="Enter city"
            value={formData.city}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>State *</label>
          <input
            className="form-control"
            type="text"
            name="state"
            placeholder="Enter state"
            value={formData.state}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Property Area *</label>
          <input
            className="form-control"
            type="number"
            name="area"
            placeholder="e.g. 1250"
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
            <option value="SQ_FT">Square Feet (sq. ft.)</option>
            <option value="SQ_M">Square Metres (sq. m.)</option>
          </select>
        </div>

        <div className="form-group">
          <label>Amenities</label>
          <input
            className="form-control"
            type="text"
            name="amenities"
            placeholder="Parking, Lift, Garden, Swimming Pool"
            value={formData.amenities}
            onChange={handleChange}
          />
          <small>Separate amenities using commas.</small>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? "Listing Property..." : "List Property"}
        </button>
      </form>
    </div>
  );

  if (modal) {
    return propertyForm;
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: "750px" }}>
        {propertyForm}
      </div>
    </div>
  );
}

export default AddProperty;
