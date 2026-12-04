import React, { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/authContext";
import OtpVerificationStep from "../components/OtpVerificationStep";

function Register({ modal = false, onClose, onSwitch }) {
  const navigate = useNavigate();
  const {
    register,
    loginWithGoogle,
    user,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [verificationSentTo, setVerificationSentTo] = useState("");
  const [otpChallenge, setOtpChallenge] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getDashboardPath = (account) =>
    account?.role === "ADMIN" ? "/admin" : "/dashboard";

  if (authLoading) return null;

  if (isAuthenticated && !modal) {
    return <Navigate to={getDashboardPath(user)} replace />;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await register(formData);
      if (res.requiresOtp) {
        setOtpChallenge(res);
      } else if (res.token && res.data) {
        handleOtpSuccess(res.data);
      } else {
        setVerificationSentTo(res.email || formData.email);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.code === "ECONNABORTED"
            ? "Request timed out. Please try again."
            : "Registration failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setLoading(true);
    try {
      const result = await loginWithGoogle(
        credentialResponse.credential,
        "register"
      );
      if (result.requiresOtp) {
        setOtpChallenge(result);
      } else if (result.token && result.data) {
        handleOtpSuccess(result.data);
      } else {
        setError("Unexpected sign-up response. Please try again.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Google sign-up failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSuccess = (loggedInUser) => {
    if (modal && onClose) onClose();
    navigate(getDashboardPath(loggedInUser), { replace: true });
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

      {otpChallenge ? (
        <OtpVerificationStep
          challenge={otpChallenge}
          onSuccess={handleOtpSuccess}
          onBack={() => setOtpChallenge(null)}
        />
      ) : verificationSentTo ? (
        <div style={{ marginTop: "30px" }}>
          <h1>Check your email</h1>
          <p className="auth-subtitle">
            We sent a verification link to <strong>{verificationSentTo}</strong>.
            Click the link in your inbox, then sign in.
          </p>
          {modal ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onSwitch}
            >
              Go to Sign In →
            </button>
          ) : (
            <Link to="/login" className="btn btn-primary">
              Go to Sign In →
            </Link>
          )}
        </div>
      ) : (
        <>
          <h1 style={{ marginTop: "30px" }}>Create your account</h1>
          <p className="auth-subtitle">
            Join EstateX and discover a smarter way to manage real estate.
          </p>

          {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}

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
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              margin: "18px 0 14px",
              color: "#888",
              fontSize: "13px",
            }}
          >
            <span style={{ flex: 1, height: "1px", background: "#e5e7eb" }} />
            <span>or</span>
            <span style={{ flex: 1, height: "1px", background: "#e5e7eb" }} />
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError("Google sign-up was cancelled or failed.")}
              text="continue_with"
              width="360"
            />
          </div>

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
        </>
      )}

      {!modal && (
        <div className="auth-footer">
          <Link to="/">← Back to Home</Link>
        </div>
      )}
    </div>
  );

  if (modal) return registerContent;
  return <div className="auth-page">{registerContent}</div>;
}

export default Register;