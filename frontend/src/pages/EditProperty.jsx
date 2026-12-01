import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import propertyServices from "../services/propertyServices";

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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

    if (isResidential && formData.propertyConfiguration === "Not Applicable") {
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

    delete propertyData.amenitiesText;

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
          <p>Update the information of your property listing.</p>
        </div>

        <Link to="/my-listings" className="btn btn-secondary">
          Back to My Listings
        </Link>
      </div>

      <form className="edit-property-form" onSubmit={handleSubmit}>
        {error && <div className="edit-property-error">{error}</div>}
        {message && <div className="edit-property-success">{message}</div>}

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
                propertyConfiguration: ["APARTMENT", "HOUSE", "VILLA"].includes(type)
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
