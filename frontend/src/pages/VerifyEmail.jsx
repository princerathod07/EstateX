import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import authService from "../services/authServices";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState("verifying"); // verifying | success | error
  const [message, setMessage] = useState("Verifying your email address...");

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setStatus("error");
        setMessage("Verification token is missing.");
        return;
      }

      try {
        const res = await authService.verifyEmail(token);
        setStatus("success");
        setMessage(res.data.message);
      } catch (err) {
        setStatus("error");
        setMessage(
          err.response?.data?.message ||
            "Verification link is invalid or has expired."
        );
      }
    };

    verify();
  }, [token]);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        <h1 style={{ marginTop: "30px" }}>
          {status === "verifying" && "Verifying email..."}
          {status === "success" && "Email verified"}
          {status === "error" && "Verification failed"}
        </h1>

        <p className="auth-subtitle">{message}</p>

        {status !== "verifying" && (
          <Link to="/login" className="btn btn-primary">
            Continue to Sign In →
          </Link>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;