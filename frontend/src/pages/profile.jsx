import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/authContext";
import authService from "../services/authServices";

function Profile() {
  const { user, refreshUser } = useAuth();
  const [formData, setFormData] = useState({name: "",phone: "",});

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await authService.updateProfile({
        name: formData.name,
        phone: formData.phone,
      });

      await refreshUser();

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <nav className="site-nav" style={{ margin: "-55px -8% 45px" }}>
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/">Home</Link>
        </div>
      </nav>

      <span className="hero-tag">ACCOUNT SETTINGS</span>

      <h1 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: "38px"
      }}>
        My Profile
      </h1>

      <p style={{ color: "#758078" }}>
        View and manage your personal information.
      </p>

      <div className="dashboard-card">
        <h2>Account Information</h2>

        <div className="form-group">
          <label>Email Address</label>
          <input
            className="form-control"
            value={user?.email || ""}
            disabled
          />
        </div>

        <div className="form-group">
          <label>Account Role</label>
          <input
            className="form-control"
            value={user?.role || ""}
            disabled
          />
        </div>
      </div>

      <div className="dashboard-card">
        <h2>Edit Personal Information</h2>

        {message && (
          <p style={{ color: "green" }}>{message}</p>
        )}

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              minLength={2}
              maxLength={50}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      <div style={{ marginTop: "25px" }}>
        <Link to="/dashboard" className="btn btn-secondary">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default Profile;
