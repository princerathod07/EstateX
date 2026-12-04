import React, { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/authContext";
import authService from "../services/authServices";
import OtpVerificationStep from "../components/OtpVerificationStep";

function Login({ modal = false, onClose, onSwitch }) {
  const navigate = useNavigate();
  const {
    login,
    loginWithGoogle,
    user,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [otpChallenge, setOtpChallenge] = useState(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getDashboardPath = (account) =>
    account?.role === "ADMIN" ? "/admin" : "/dashboard";

  if (authLoading) return null;

  if (isAuthenticated) {
    return modal ? null : <Navigate to={getDashboardPath(user)} replace />;
  }

  const handleLoginSuccess = (loggedInUser) => {
    if (modal && onClose) onClose();
    navigate(getDashboardPath(loggedInUser), { replace: true });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setUnverifiedEmail("");
    setLoading(true);

    try {
      const result = await login(formData);
      if (result.requiresOtp) {
        setOtpChallenge(result);
      } else if (result.token && result.data) {
        handleLoginSuccess(result.data);
      } else {
        setError("Unexpected login response. Please try again.");
      }
    } catch (err) {
      if (err.response?.data?.requiresEmailVerification) {
        setUnverifiedEmail(err.response.data.email || formData.email);
      }
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const result = await loginWithGoogle(
        credentialResponse.credential,
        "login"
      );
      if (result.requiresOtp) {
        setOtpChallenge(result);
      } else if (result.token && result.data) {
        handleLoginSuccess(result.data);
      } else {
        setError("Unexpected login response. Please try again.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Google sign-in failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      await authService.resendVerification(unverifiedEmail);
      setInfo("Verification link sent. Please check your email.");
      setError("");
    } catch {
      setError("Failed to resend verification email.");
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

      {otpChallenge ? (
        <OtpVerificationStep
          challenge={otpChallenge}
          onSuccess={handleLoginSuccess}
          onBack={() => setOtpChallenge(null)}
        />
      ) : (
        <>
          <h1 style={{ marginTop: "30px" }}>Welcome back</h1>
          <p className="auth-subtitle">
            Sign in to continue your property journey.
          </p>

          {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
          {info && <p style={{ color: "green", fontSize: "14px" }}>{info}</p>}

          {unverifiedEmail && (
            <button
              type="button"
              className="auth-modal-switch-link"
              style={{ marginBottom: "12px" }}
              onClick={handleResendVerification}
            >
              Resend verification email
            </button>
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
              {loading ? "Signing in..." : "Sign In"}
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
              onError={() => setError("Google sign-in was cancelled or failed.")}
              text="continue_with"
              width="360"
            />
          </div>

          <div className="auth-footer">
            Don&apos;t have an account?{" "}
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
        </>
      )}

      {!modal && (
        <div className="auth-footer">
          <Link to="/">← Back to Home</Link>
        </div>
      )}
    </div>
  );

  if (modal) return loginContent;
  return <div className="auth-page">{loginContent}</div>;
}

export default Login;