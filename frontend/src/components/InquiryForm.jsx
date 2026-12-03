
import React, { useState } from "react";
import inquiryServices from "../services/inquiryServices";

const InquiryForm = ({ property, onClose, onSuccess }) => {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (message.trim().length < 10) {
      setError("Please enter at least 10 characters.");
      return;
    }

    if (message.trim().length > 1000) {
      setError("Your message cannot exceed 1000 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await inquiryServices.createInquiry(property._id, message.trim());

      setSuccess("Your inquiry has been submitted successfully.");
      setMessage("");

      onSuccess?.();

      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your inquiry."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-modal-overlay inquiry-modal-overlay"
      onClick={onClose}
    >
      <div
        className="inquiry-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="inquiry-modal-header">
          <div>
            <h2>Contact Property Owner</h2>
            <p>{property.title}</p>
          </div>

          <button
            type="button"
            className="inquiry-close-button"
            onClick={onClose}
            aria-label="Close inquiry form"
          >
            ×
          </button>
        </div>

        {error && <p className="inquiry-error">{error}</p>}
        {success && <p className="inquiry-success">{success}</p>}

        {!success && (
          <form onSubmit={handleSubmit}>
            <label htmlFor="inquiry-message">
              Your Message
            </label>

            <textarea
              id="inquiry-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Hello, I am interested in this property. Could you please share more details?"
              rows={6}
              minLength={10}
              maxLength={1000}
              required
            />

            <div className="inquiry-character-count">
              {message.length}/1000 characters
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Inquiry"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default InquiryForm;
