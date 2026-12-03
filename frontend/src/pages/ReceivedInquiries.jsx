
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import inquiryServices from "../services/inquiryServices";

const ReceivedInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await inquiryServices.getReceivedInquiries();
      setInquiries(response.data.inquiries || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load received inquiries."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleStatusChange = async (inquiryId, status) => {
    try {
      setUpdatingId(inquiryId);
      setError("");

      const response = await inquiryServices.updateInquiryStatus(
        inquiryId,
        status
      );

      setInquiries((previous) =>
        previous.map((inquiry) =>
          inquiry._id === inquiryId
            ? response.data.inquiry
            : inquiry
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update inquiry status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <main className="inquiries-page">
        <p>Loading received inquiries...</p>
      </main>
    );
  }

  return (
    <main className="inquiries-page">
      <header className="inquiries-page-header">
        <div>
          <h1>Received Inquiries</h1>
          <p>Manage interest shown in your property listings.</p>
        </div>

        <Link to="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </header>

      {error && <p className="inquiry-error">{error}</p>}

      {inquiries.length === 0 ? (
        <div className="inquiries-empty">
          <h2>No inquiries received yet</h2>
          <p>When buyers contact you, their inquiries will appear here.</p>
        </div>
      ) : (
        <div className="inquiries-list">
          {inquiries.map((inquiry) => (
            <article className="inquiry-card" key={inquiry._id}>
              <div className="inquiry-card-header">
                <div>
                  <h2>
                    {inquiry.property?.title || "Property unavailable"}
                  </h2>
                  <p>
                    {inquiry.property
                      ? `${inquiry.property.city}, ${inquiry.property.state}`
                      : "Property details unavailable"}
                  </p>
                </div>

                <span className={`inquiry-status ${inquiry.status.toLowerCase()}`}>
                  {inquiry.status}
                </span>
              </div>

              <div className="inquiry-buyer-details">
                <strong>Buyer Details</strong>
                <p>{inquiry.buyer?.name || "Buyer"}</p>
                <p>{inquiry.buyer?.email || "Email unavailable"}</p>
                {inquiry.buyer?.phone && (
                  <p>{inquiry.buyer.phone}</p>
                )}
              </div>

              <div className="inquiry-message">
                <strong>Buyer's Message</strong>
                <p>{inquiry.message}</p>
              </div>

              <div className="inquiry-card-footer">
                <small>
                  Received:{" "}
                  {new Date(inquiry.createdAt).toLocaleDateString("en-IN")}
                </small>

                {inquiry.property && (
                  <Link to={`/property/${inquiry.property._id}`}>
                    View Property
                  </Link>
                )}
              </div>

              <div className="inquiry-status-controls">
                <label htmlFor={`status-${inquiry._id}`}>
                  Update Status
                </label>

                <select
                  id={`status-${inquiry._id}`}
                  value={inquiry.status}
                  disabled={updatingId === inquiry._id}
                  onChange={(event) =>
                    handleStatusChange(inquiry._id, event.target.value)
                  }
                >
                  <option value="PENDING">Pending</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="CLOSED">Closed</option>
                </select>

                {updatingId === inquiry._id && (
                  <small>Updating...</small>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default ReceivedInquiries;
