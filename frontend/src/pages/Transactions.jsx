import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/authContext";
import inquiryServices from "../services/inquiryServices";
import siteVisitServices from "../services/siteVisitServices";
import offerServices from "../services/offerServices";

const sameId = (first, second) => {
  const firstId = first?._id || first;
  const secondId = second?._id || second;

  return String(firstId || "") === String(secondId || "");
};

function Transactions() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("visits");

  const [inquiries, setInquiries] = useState([]);
  const [siteVisits, setSiteVisits] = useState([]);
  const [offers, setOffers] = useState([]);

  const [selectedInquiry, setSelectedInquiry] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [offerAmount, setOfferAmount] = useState("");

  const [proposedTimes, setProposedTimes] = useState({});
  const [counterAmounts, setCounterAmounts] = useState({});

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const loadTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const [inquiryResponse, visitResponse, offerResponse] =
        await Promise.all([
          inquiryServices.getMyInquiries(),
          siteVisitServices.getSiteVisits(),
          offerServices.getOffers(),
        ]);

      setInquiries(inquiryResponse.data.inquiries || []);
      setSiteVisits(visitResponse.data.siteVisits || []);
      setOffers(offerResponse.data.offers || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load site visits and offers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const handleCreateSiteVisit = async (event) => {
    event.preventDefault();

    if (!selectedInquiry || !visitDate) {
      setError("Select an inquiry and site visit date.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await siteVisitServices.createSiteVisit(
        selectedInquiry,
        new Date(visitDate).toISOString()
      );

      setVisitDate("");
      setSelectedInquiry("");

      setSuccess("Site visit request submitted successfully.");

      await loadTransactions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit site visit request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateOffer = async (event) => {
    event.preventDefault();

    const amount = Number(offerAmount);

    if (!selectedInquiry || !Number.isFinite(amount) || amount <= 0) {
      setError("Select an inquiry and enter a valid offer amount.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await offerServices.createOffer(selectedInquiry, amount);

      setOfferAmount("");
      setSelectedInquiry("");

      setSuccess("Your offer has been submitted successfully.");

      await loadTransactions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your offer."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVisitResponse = async (
    visitId,
    action,
    proposedAt
  ) => {
    try {
      setError("");
      setSuccess("");

      await siteVisitServices.respondToSiteVisit(
        visitId,
        action,
        proposedAt
      );

      setSuccess("Site visit updated successfully.");
      await loadTransactions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update site visit."
      );
    }
  };

  const handleOfferResponse = async (
    offerId,
    action,
    counterAmount
  ) => {
    try {
      setError("");
      setSuccess("");

      await offerServices.respondToOffer(
        offerId,
        action,
        counterAmount
      );

      setSuccess("Offer updated successfully.");
      await loadTransactions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update offer."
      );
    }
  };

  const getVisitRole = (visit) =>
    sameId(visit.buyer, user) ? "BUYER" : "OWNER";

  const getOfferRole = (offer) =>
    sameId(offer.buyer, user) ? "BUYER" : "OWNER";

  const getInquiryLabel = (inquiry) => {
    const property = inquiry.property;

    return `${property?.title || "Property"} — ${
      property?.city || ""
    }`;
  };

  const availableVisitInquiries = inquiries.filter((inquiry) => {
  const hasActiveVisit = siteVisits.some(
    (visit) =>
      sameId(visit.inquiry, inquiry._id) &&
      ["PENDING", "RESCHEDULED", "ACCEPTED"].includes(visit.status)
  );

  return inquiry.status !== "CLOSED" && !hasActiveVisit;
});

const availableOfferInquiries = inquiries.filter((inquiry) => {
  const hasOffer = offers.some(
    (offer) => sameId(offer.inquiry, inquiry._id)
  );

  return inquiry.status !== "CLOSED" && !hasOffer;
});

  if (loading) {
    return (
      <div className="transactions-status">
        <div className="dashboard-loader"></div>
        <p>Loading transactions...</p>
      </div>
    );
  }

  return (
    <div className="transactions-page">
      <nav className="site-nav">
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
        </div>
      </nav>

      <main className="transactions-container">
        <div className="transactions-header">
          <div>
            <h1>Site Visits & Offers</h1>
            <p>
              Manage property visits and purchase negotiations.
            </p>
          </div>
        </div>

        {error && (
          <div className="transaction-alert error">
            {error}
          </div>
        )}

        {success && (
          <div className="transaction-alert success">
            {success}
          </div>
        )}

        <div className="transaction-tabs">
          <button
            type="button"
            className={activeTab === "visits" ? "active" : ""}
            onClick={() => {
              setActiveTab("visits");
              setError("");
              setSuccess("");
            }}
          >
            Site Visits ({siteVisits.length})
          </button>

          <button
            type="button"
            className={activeTab === "offers" ? "active" : ""}
            onClick={() => {
              setActiveTab("offers");
              setError("");
              setSuccess("");
            }}
          >
            Offers ({offers.length})
          </button>
        </div>

        {/* SITE VISITS */}
        {activeTab === "visits" && (
          <section className="transaction-section">
            <div className="transaction-section-heading">
              <h2>Site Visit Management</h2>
              <p>
                Request a visit or manage incoming visit requests.
              </p>
            </div>

            {/* Buyer request form */}
{availableVisitInquiries.length > 0 && (              <form
                className="transaction-form"
                onSubmit={handleCreateSiteVisit}
              >
                <h3>Request a Property Visit</h3>

                <label>Select Property Inquiry</label>

                <select
                  value={selectedInquiry}
                  onChange={(event) =>
                    setSelectedInquiry(event.target.value)
                  }
                  required
                >
                  <option value="">Choose an inquiry</option>

                  {availableVisitInquiries.map((inquiry) => (
                    <option
                      key={inquiry._id}
                      value={inquiry._id}
                    >
                      {getInquiryLabel(inquiry)}
                    </option>
                  ))}
                </select>

                <label>Preferred Date and Time</label>

                <input
                  type="datetime-local"
                  value={visitDate}
                  min={new Date().toISOString().slice(0, 16)}
                  onChange={(event) =>
                    setVisitDate(event.target.value)
                  }
                  required
                />

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Submitting..."
                    : "Request Site Visit"}
                </button>
              </form>
            )}

            <div className="transaction-list">
              {siteVisits.length === 0 ? (
                <div className="transaction-empty">
                  <h3>No Site Visits Yet</h3>
                  <p>
                    Your site visit requests and received requests
                    will appear here.
                  </p>
                </div>
              ) : (
                siteVisits.map((visit) => {
                  const role = getVisitRole(visit);
                  const isOwner = role === "OWNER";

                  return (
                    <article
                      className="transaction-card"
                      key={visit._id}
                    >
                      <div className="transaction-card-header">
                        <div>
                          <h3>
                            {visit.property?.title || "Property"}
                          </h3>

                          <p>
                            {visit.property?.city},{" "}
                            {visit.property?.state}
                          </p>
                        </div>

                        <span
                          className={`transaction-status ${visit.status.toLowerCase()}`}
                        >
                          {visit.status}
                        </span>
                      </div>

                      <div className="transaction-details">
                        <p>
                          <strong>
                            {isOwner ? "Buyer" : "Owner"}:
                          </strong>{" "}
                          {isOwner
                            ? visit.buyer?.name
                            : visit.owner?.name}
                        </p>

                        <p>
                          <strong>Requested:</strong>{" "}
                          {formatDate(visit.requestedAt)}
                        </p>

                        {visit.proposedAt && (
                          <p>
                            <strong>Proposed alternative:</strong>{" "}
                            {formatDate(visit.proposedAt)}
                          </p>
                        )}
                      </div>

                      {/* Owner actions */}
                      {isOwner && visit.status === "PENDING" && (
                        <div className="transaction-actions">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() =>
                              handleVisitResponse(
                                visit._id,
                                "ACCEPT"
                              )
                            }
                          >
                            Accept
                          </button>

                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() =>
                              handleVisitResponse(
                                visit._id,
                                "REJECT"
                              )
                            }
                          >
                            Reject
                          </button>

                          <div className="transaction-reschedule">
                            <input
                              type="datetime-local"
                              min={new Date().toISOString().slice(0, 16)}
                              value={proposedTimes[visit._id] || ""}
                              onChange={(event) =>
                                setProposedTimes((previous) => ({
                                  ...previous,
                                  [visit._id]: event.target.value,
                                }))
                              }
                            />

                            <button
                              type="button"
                              className="btn btn-outline"
                              disabled={!proposedTimes[visit._id]}
                              onClick={() =>
                                handleVisitResponse(
                                  visit._id,
                                  "RESCHEDULE",
                                  new Date(
                                    proposedTimes[visit._id]
                                  ).toISOString()
                                )
                              }
                            >
                              Suggest Another Time
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Buyer actions */}
                      {!isOwner && visit.status === "RESCHEDULED" && (
                        <div className="transaction-actions">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() =>
                              handleVisitResponse(
                                visit._id,
                                "ACCEPT_PROPOSED"
                              )
                            }
                          >
                            Accept Proposed Time
                          </button>

                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() =>
                              handleVisitResponse(
                                visit._id,
                                "REJECT_PROPOSED"
                              )
                            }
                          >
                            Decline Proposed Time
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* OFFERS */}
        {activeTab === "offers" && (
          <section className="transaction-section">
            <div className="transaction-section-heading">
              <h2>Offer Negotiation</h2>
              <p>
                Submit purchase offers and negotiate with property owners.
              </p>
            </div>

            {/* Buyer offer form */}
            {availableOfferInquiries.length > 0 && (
              <form
                className="transaction-form"
                onSubmit={handleCreateOffer}
              >
                <h3>Submit a Purchase Offer</h3>

                <label>Select Property Inquiry</label>

                <select
                  value={selectedInquiry}
                  onChange={(event) =>
                    setSelectedInquiry(event.target.value)
                  }
                  required
                >
                  <option value="">Choose an inquiry</option>

                  {availableOfferInquiries.map((inquiry) => (
                    <option
                      key={inquiry._id}
                      value={inquiry._id}
                    >
                      {getInquiryLabel(inquiry)}
                    </option>
                  ))}
                </select>

                <label>Your Offer Amount (INR)</label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Enter your offer amount"
                  value={offerAmount}
                  onChange={(event) =>
                    setOfferAmount(event.target.value)
                  }
                  required
                />

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Offer"}
                </button>
              </form>
            )}

            <div className="transaction-list">
              {offers.length === 0 ? (
                <div className="transaction-empty">
                  <h3>No Offers Yet</h3>
                  <p>
                    Submitted and received offers will appear here.
                  </p>
                </div>
              ) : (
                offers.map((offer) => {
                  const role = getOfferRole(offer);
                  const isOwner = role === "OWNER";

                  return (
                    <article
                      className="transaction-card"
                      key={offer._id}
                    >
                      <div className="transaction-card-header">
                        <div>
                          <h3>
                            {offer.property?.title || "Property"}
                          </h3>

                          <p>
                            {offer.property?.city},{" "}
                            {offer.property?.state}
                          </p>
                        </div>

                        <span
                          className={`transaction-status ${offer.status.toLowerCase()}`}
                        >
                          {offer.status}
                        </span>
                      </div>

                      <div className="offer-current-amount">
                        <span>Current Negotiated Amount</span>
                        <strong>
                          {formatPrice(offer.currentAmount)}
                        </strong>
                      </div>

                      <div className="offer-history">
                        <h4>Negotiation History</h4>

                        {offer.history.map((entry) => (
                          <div
                            className="offer-history-item"
                            key={entry._id}
                          >
                            <div>
                              <strong>
                                {entry.action.replaceAll("_", " ")}
                              </strong>

                              <small>
                                {entry.by?.name || "Participant"} ·{" "}
                                {formatDate(entry.createdAt)}
                              </small>
                            </div>

                            <strong>
                              {formatPrice(entry.amount)}
                            </strong>
                          </div>
                        ))}
                      </div>

                      {/* Owner actions */}
                      {isOwner && offer.status === "PENDING" && (
                        <div className="transaction-actions">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() =>
                              handleOfferResponse(
                                offer._id,
                                "ACCEPT"
                              )
                            }
                          >
                            Accept Offer
                          </button>

                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() =>
                              handleOfferResponse(
                                offer._id,
                                "REJECT"
                              )
                            }
                          >
                            Reject Offer
                          </button>

                          <div className="transaction-reschedule">
                            <input
                              type="number"
                              min="1"
                              step="1"
                              placeholder="Counteroffer amount"
                              value={counterAmounts[offer._id] || ""}
                              onChange={(event) =>
                                setCounterAmounts((previous) => ({
                                  ...previous,
                                  [offer._id]: event.target.value,
                                }))
                              }
                            />

                            <button
                              type="button"
                              className="btn btn-outline"
                              disabled={
                                !counterAmounts[offer._id] ||
                                Number(counterAmounts[offer._id]) <= 0
                              }
                              onClick={() =>
                                handleOfferResponse(
                                  offer._id,
                                  "COUNTER",
                                  Number(counterAmounts[offer._id])
                                )
                              }
                            >
                              Send Counteroffer
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Buyer actions */}
                      {!isOwner && offer.status === "COUNTERED" && (
                        <div className="transaction-actions">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() =>
                              handleOfferResponse(
                                offer._id,
                                "ACCEPT_COUNTER"
                              )
                            }
                          >
                            Accept Counteroffer
                          </button>

                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() =>
                              handleOfferResponse(
                                offer._id,
                                "REJECT_COUNTER"
                              )
                            }
                          >
                            Reject Counteroffer
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default Transactions;