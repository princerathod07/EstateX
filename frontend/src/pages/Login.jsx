
import React, { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function Login({ modal = false, onClose, onSwitch }) {
  const navigate = useNavigate();
  const { login, user, isAuthenticated, loading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getDashboardPath = (account) =>
    account?.role === "ADMIN" ? "/admin" : "/dashboard";

  if (authLoading) return null;

  if (isAuthenticated) {
    return modal ? null : (
      <Navigate to={getDashboardPath(user)} replace />
    );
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
      const loggedInUser = await login(formData);

      if (modal) {
        onClose();
      }

      navigate(getDashboardPath(loggedInUser), { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const loginContent = (
    <div className="auth-card">
      {modal && (
        <button
          type="button"
          className="auth-modal-close"
          onClick={onClose}
          aria-label="Close login"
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

      <h1 style={{ marginTop: "30px" }}>Welcome back</h1>

      <p className="auth-subtitle">
        Sign in to continue your property journey.
      </p>

      {error && (
        <p style={{ color: "red", fontSize: "14px" }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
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
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className="form-control"
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In →"}
        </button>
      </form>

      <div className="auth-footer">
        Don't have an account?{" "}
        {modal ? (
          <button
            type="button"
            className="auth-modal-switch-link"
            onClick={onSwitch}
          >
            Create an account
          </button>
        ) : (
          <Link to="/register">Create an account</Link>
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
    return loginContent;
  }

  return <div className="auth-page">{loginContent}</div>;
}

export default Login;
