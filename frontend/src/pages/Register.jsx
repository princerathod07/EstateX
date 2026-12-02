import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function Register({ modal = false, onClose, onSwitch }) {
  const navigate = useNavigate();
  const { register, isAuthenticated, loading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (authLoading) return null;

  if (isAuthenticated && !modal) {
    navigate("/dashboard");
    return null;
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(formData);

      if (modal) {
        onClose();
      }

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const registerContent = (
    <div className="auth-card">
      {modal && (
        <button
          type="button"
          className="auth-modal-close"
          onClick={onClose}
          aria-label="Close registration"
        >
          ×
        </button>
      )}

      {modal ? (
        <div className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </div>
      ) : (
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>
      )}

      <h1 style={{ marginTop: "30px" }}>
        Create your account
      </h1>

      <p className="auth-subtitle">
        Join EstateX and discover a smarter way to manage real estate.
      </p>

      {error && (
        <p style={{ color: "red", fontSize: "14px" }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            className="form-control"
            minLength={2}
            maxLength={50}
            required
          />
        </div>

        <div className="form-group">
          <label>Email address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            className="form-control"
            required
          />
        </div>

        <div className="form-group">
          <label>Phone number (optional)</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="Enter your phone number"
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
            className="form-control"
            minLength={8}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create Account →"}
        </button>
      </form>

      <div className="auth-footer">
        Already have an account?{" "}
        {modal ? (
          <button
            type="button"
            className="auth-modal-switch-link"
            onClick={onSwitch}
          >
            Sign in
          </button>
        ) : (
          <Link to="/login">Sign in</Link>
        )}
      </div>

      {!modal && (
        <div className="auth-footer">
          <Link to="/">← Back to Home</Link>
        </div>
      )}
    </div>
  );

  if (modal) {
    return registerContent;
  }

  return <div className="auth-page">{registerContent}</div>;
}

export default Register;
