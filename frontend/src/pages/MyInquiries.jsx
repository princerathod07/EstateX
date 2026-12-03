
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import inquiryServices from "../services/inquiryServices";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

const MyInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await inquiryServices.getMyInquiries();
      setInquiries(response.data.inquiries || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your inquiries."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this inquiry?")) {
      return;
    }

    try {
      await inquiryServices.deleteInquiry(id);

      setInquiries((previous) =>
        previous.filter((inquiry) => inquiry._id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete inquiry."
      );
    }
  };

  if (loading) {
    return (
      <main className="inquiries-page">
        <p>Loading your inquiries...</p>
      </main>
    );
  }

  return (
    <main className="inquiries-page">
      <header className="inquiries-page-header">
        <div>
          <h1>My Inquiries</h1>
          <p>Track the properties you have contacted.</p>
        </div>

        <Link to="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </header>

      {error && <p className="inquiry-error">{error}</p>}

      {inquiries.length === 0 ? (
        <div className="inquiries-empty">
          <h2>No inquiries yet</h2>
          <p>Your submitted property inquiries will appear here.</p>
          <Link to="/" className="btn btn-primary">
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="inquiries-list">
          {inquiries.map((inquiry) => {
            const property = inquiry.property;

            return (
              <article className="inquiry-card" key={inquiry._id}>
                <div className="inquiry-card-header">
                  <div>
                    <h2>
                      {property?.title || "Property unavailable"}
                    </h2>
                    <p>
                      {property
                        ? `${property.city}, ${property.state}`
                        : "This property is no longer available."}
                    </p>
                  </div>

                  <span className={`inquiry-status ${inquiry.status.toLowerCase()}`}>
                    {inquiry.status}
                  </span>
                </div>

                {property && (
                  <p className="inquiry-property-price">
                    {formatPrice(property.price)}
                  </p>
                )}

                <div className="inquiry-message">
                  <strong>Your message</strong>
                  <p>{inquiry.message}</p>
                </div>

                <div className="inquiry-owner-details">
                  <strong>Property Owner</strong>
                  <p>{inquiry.owner?.name || "Owner"}</p>
                  {inquiry.owner?.email && (
                    <p>{inquiry.owner.email}</p>
                  )}
                </div>

                <div className="inquiry-card-footer">
                  <small>
                    Submitted:{" "}
                    {new Date(inquiry.createdAt).toLocaleDateString("en-IN")}
                  </small>

                  {property && (
                    <Link to={`/property/${property._id}`}>
                      View Property
                    </Link>
                  )}

                  <button
                    type="button"
                    className="inquiry-delete-button"
                    onClick={() => handleDelete(inquiry._id)}
                  >
                    Delete Inquiry
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default MyInquiries;
