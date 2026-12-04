import React, { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";

function OtpVerificationStep({ challenge, onSuccess, onBack }) {
  const { verifyLoginOtp, resendLoginOtp } = useAuth();

  const [otpToken, setOtpToken] = useState(challenge.otpToken);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(challenge.resendCooldownSeconds || 60);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setOtpToken(challenge.otpToken);
    setCooldown(challenge.resendCooldownSeconds || 60);
  }, [challenge]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      const loggedInUser = await verifyLoginOtp(otpToken, otp);
      onSuccess(loggedInUser);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setError("");
    setInfo("");

    try {
      const updated = await resendLoginOtp(otpToken);
      setOtpToken(updated.otpToken);
      setCooldown(updated.resendCooldownSeconds || 60);
      setInfo("A new 6-digit code has been sent to your email.");
    } catch (err) {
      if (err.response?.data?.retryAfterSeconds) {
        setCooldown(err.response.data.retryAfterSeconds);
      }
      setError(err.response?.data?.message || "Could not resend OTP.");
    }
  };

  return (
    <div>
      <h1 style={{ marginTop: "30px" }}>Verify your email</h1>
      <p className="auth-subtitle">
        Enter the 6-digit code sent to <strong>{challenge.maskedEmail}</strong>
        {challenge.isPendingRegistration ? " to create your account." : "."}{" "}
        It expires in 5 minutes.
      </p>

      {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
      {info && <p style={{ color: "green", fontSize: "14px" }}>{info}</p>}

      <form onSubmit={handleVerify}>
        <div className="form-group">
          <label>6-digit verification code</label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter 6-digit OTP"
            className="form-control"
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || otp.length !== 6}
        >
          {loading
            ? challenge.isPendingRegistration
              ? "Creating account..."
              : "Verifying..."
            : challenge.isPendingRegistration
            ? "Verify & Create Account →"
            : "Verify & Continue →"}
        </button>
      </form>

      <div className="auth-footer" style={{ display: "flex", justifyContent: "space-between", marginTop: "14px" }}>
        <button
          type="button"
          className="auth-modal-switch-link"
          onClick={handleResend}
          disabled={cooldown > 0}
        >
          {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend OTP"}
        </button>

        <button
          type="button"
          className="auth-modal-switch-link"
          onClick={onBack}
        >
          Use another method
        </button>
      </div>
    </div>
  );
}

export default OtpVerificationStep;