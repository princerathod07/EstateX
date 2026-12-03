
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

import Profile from "./profile";
import AddProperty from "./AddProperty";

import BuyerPreferencesModal from "../components/BuyerPreferencesModal";
import NotificationBell from "../components/NotificationBell";

import favoriteServices from "../services/favoriteServices";
import propertyServices from "../services/propertyServices";
import inquiryServices from "../services/inquiryServices";
import siteVisitServices from "../services/siteVisitServices";
import offerServices from "../services/offerServices";

function Dashboard() {
  const { user, loading, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [refreshing, setRefreshing] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);

  const [dashboardError, setDashboardError] = useState("");
  const [activeSection, setActiveSection] = useState("buyer");

  // Dashboard statistics
  const [savedPropertiesCount, setSavedPropertiesCount] = useState(0);
  const [myListingsCount, setMyListingsCount] = useState(0);
  const [myInquiriesCount, setMyInquiriesCount] = useState(0);
  const [receivedInquiriesCount, setReceivedInquiriesCount] = useState(0);
  const [siteVisitsCount, setSiteVisitsCount] = useState(0);
  const [activeOffersCount, setActiveOffersCount] = useState(0);

  const isBuyer = activeSection === "buyer";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Refresh logged-in user information
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setDashboardError("");
        setRefreshing(true);
        await refreshUser();
      } catch (error) {
        setDashboardError(
          error.response?.data?.message ||
            "Unable to load dashboard information."
        );
      } finally {
        setRefreshing(false);
      }
    };

    if (!loading && user) {
      loadDashboard();
    }
  }, [loading]);

  // Fetch saved properties count
  useEffect(() => {
    const fetchSavedPropertiesCount = async () => {
      try {
        const response = await favoriteServices.getFavorites();

        setSavedPropertiesCount(
          response.data.favorites?.length || 0
        );
      } catch (error) {
        console.error(
          "Unable to fetch saved properties count:",
          error.response?.data || error.message
        );
      }
    };

    if (!loading && user?.role === "USER") {
      fetchSavedPropertiesCount();
    }
  }, [loading, user]);

  // Fetch owner listings count
  useEffect(() => {
    const fetchMyListingsCount = async () => {
      try {
        const response = await propertyServices.getMyListings();

        const listings =
          response.data.data ||
          response.data.properties ||
          [];

        setMyListingsCount(
          response.data.count ?? listings.length
        );
      } catch (error) {
        console.error(
          "Unable to fetch my listings count:",
          error.response?.data || error.message
        );
      }
    };

    if (!loading && user?.role === "USER") {
      fetchMyListingsCount();
    }
  }, [loading, user]);

  // Fetch buyer and owner inquiry counts
  useEffect(() => {
    const fetchInquiryCounts = async () => {
      try {
        const [myResponse, receivedResponse] = await Promise.all([
          inquiryServices.getMyInquiries(),
          inquiryServices.getReceivedInquiries(),
        ]);

        setMyInquiriesCount(myResponse.data.count || 0);
        setReceivedInquiriesCount(receivedResponse.data.count || 0);
      } catch (error) {
        console.error(
          "Unable to fetch inquiry counts:",
          error.response?.data || error.message
        );
      }
    };

    if (!loading && user?.role === "USER") {
      fetchInquiryCounts();
    }
  }, [loading, user]);

  // Fetch site visit and active offer counts
  useEffect(() => {
    const fetchTransactionCounts = async () => {
      try {
        const [visitResponse, offerResponse] = await Promise.all([
          siteVisitServices.getSiteVisits(),
          offerServices.getOffers(),
        ]);

        const siteVisits = visitResponse.data.siteVisits || [];
        const offers = offerResponse.data.offers || [];

        // Count site visits where the logged-in user is the buyer
        const buyerVisits = siteVisits.filter(
          (visit) =>
            String(visit.buyer?._id || visit.buyer) ===
            String(user._id)
        );

        // Count pending and countered offers where user is the owner
        const ownerActiveOffers = offers.filter(
          (offer) =>
            String(offer.owner?._id || offer.owner) ===
              String(user._id) &&
            ["PENDING", "COUNTERED"].includes(offer.status)
        );

        setSiteVisitsCount(buyerVisits.length);
        setActiveOffersCount(ownerActiveOffers.length);
      } catch (error) {
        console.error(
          "Unable to fetch transaction counts:",
          error.response?.data || error.message
        );
      }
    };

    if (!loading && user?.role === "USER") {
      fetchTransactionCounts();
    }
  }, [loading, user]);

  if (loading || refreshing) {
    return (
      <div className="dashboard-status">
        <div className="dashboard-loader"></div>
        <p>Loading your EstateX dashboard...</p>
      </div>
    );
  }

  if (dashboardError) {
    return (
      <div className="dashboard-status">
        <h2>Unable to load dashboard</h2>
        <p>{dashboardError}</p>

        <button
          className="btn btn-primary"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="user-dashboard">

      {/* Top Navigation */}
      <header className="user-dashboard-header">
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        <div className="dashboard-header-actions">
          {user?.role === "USER" && (
            <div className="dashboard-preference-actions">
              <NotificationBell />

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowPreferences(true)}
              >
                My Preferences
              </button>
            </div>
          )}

          <div className="dashboard-user-info">
            <div className="dashboard-user-name">
              <strong>{user?.name || "User"}</strong>
              <span>{user?.role || "USER"}</span>
            </div>

            <div className="user-buttons">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowProfile(true)}
              >
                My Profile
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="dashboard-main">

        {/* Welcome Header */}
        <section className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">
              ESTATEX WORKSPACE
            </p>

            <h1>
              Welcome back, {user?.name?.split(" ")[0] || "User"}!
            </h1>

            <p>
              Manage your real estate activities in one place.
            </p>
          </div>
        </section>

        {/* Buyer / Owner Switch */}
        <div className="workspace-switch">
          <button
            className={
              isBuyer
                ? "workspace-tab selected"
                : "workspace-tab"
            }
            onClick={() => setActiveSection("buyer")}
          >
            Buyer Workspace
          </button>

          <button
            className={
              !isBuyer
                ? "workspace-tab selected"
                : "workspace-tab"
            }
            onClick={() => setActiveSection("owner")}
          >
            Owner Workspace
          </button>
        </div>

        {/* Workspace Heading */}
        <section className="workspace-heading">
          <h2>
            {isBuyer ? "Buyer Overview" : "Owner Overview"}
          </h2>

          <p>
            {isBuyer
              ? "Discover properties and manage your property interests."
              : "Manage your property listings and connect with potential buyers."}
          </p>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">
          {isBuyer ? (
            <>
              <div className="dashboard-stat-card">
                <span>Saved Properties</span>
                <h3>{savedPropertiesCount}</h3>
                <p>Your favourite properties</p>
              </div>

              <div className="dashboard-stat-card">
                <span>My Inquiries</span>
                <h3>{myInquiriesCount}</h3>
                <p>Properties you've contacted</p>
              </div>

              <div className="dashboard-stat-card">
                <span>Site Visits</span>
                <h3>{siteVisitsCount}</h3>
                <p>Your property visit requests</p>
              </div>
            </>
          ) : (
            <>
              <div className="dashboard-stat-card">
                <span>My Listings</span>
                <h3>{myListingsCount}</h3>
                <p>Properties you've listed</p>
              </div>

              <div className="dashboard-stat-card">
                <span>Received Inquiries</span>
                <h3>{receivedInquiriesCount}</h3>
                <p>Interested potential buyers</p>
              </div>

              <div className="dashboard-stat-card">
                <span>Active Offers</span>
                <h3>{activeOffersCount}</h3>
                <p>Pending and countered offers</p>
              </div>
            </>
          )}
        </section>

        {/* Workspace Actions */}
        <section className="dashboard-actions-section">
          <h2>
            {isBuyer ? "Buyer Actions" : "Owner Actions"}
          </h2>

          <p>
            {isBuyer
              ? "Everything you need to find and manage your ideal property."
              : "Everything you need to manage your property business."}
          </p>

          <div className="dashboard-actions-grid">
            {isBuyer ? (
              <>
                <div className="dashboard-action-card">
                  <h3>Explore Properties</h3>
                  <p>
                    Discover properties that match your requirements.
                  </p>

                  <Link to="/" className="btn btn-primary">
                    Explore Properties →
                  </Link>
                </div>

                <div className="dashboard-action-card">
                  <h3>Saved Properties</h3>
                  <p>
                    View and manage your favourite properties.
                  </p>

                  <Link
                    to="/saved-properties"
                    className="btn btn-primary"
                  >
                    Saved Properties →
                  </Link>
                </div>

                <div className="dashboard-action-card">
                  <h3>My Inquiries</h3>
                  <p>
                    Track your property inquiries and responses.
                  </p>

                  <Link
                    to="/my-inquiries"
                    className="btn btn-primary"
                  >
                    My Inquiries →
                  </Link>
                </div>

                <div className="dashboard-action-card">
                  <h3>Scheduled Visits</h3>
                  <p>
                    Request and manage your property visits.
                  </p>

                  <Link
                    to="/transactions"
                    className="btn btn-primary"
                  >
                    Manage Site Visits →
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="dashboard-action-card">
                  <h3>Add New Property</h3>
                  <p>
                    Create a new property listing on EstateX.
                  </p>

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setShowAddProperty(true)}
                  >
                    Add Property →
                  </button>
                </div>

                <div className="dashboard-action-card">
                  <h3>My Listings</h3>
                  <p>
                    View and manage all your listed properties.
                  </p>

                  <Link
                    to="/my-listings"
                    className="btn btn-primary"
                  >
                    My Listings →
                  </Link>
                </div>

                <div className="dashboard-action-card">
                  <h3>Received Inquiries</h3>
                  <p>
                    Connect with interested property buyers.
                  </p>

                  <Link
                    to="/received-inquiries"
                    className="btn btn-primary"
                  >
                    Received Inquiries →
                  </Link>
                </div>

                <div className="dashboard-action-card">
                  <h3>Manage Offers</h3>
                  <p>
                    Review purchase offers and negotiate with buyers.
                  </p>

                  <Link
                    to="/transactions"
                    className="btn btn-primary"
                  >
                    Manage Offers →
                  </Link>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          EstateX · Your smarter real estate experience
        </footer>
      </main>

      {/* Buyer Preferences Modal */}
      {showPreferences && user?.role === "USER" && (
        <BuyerPreferencesModal
          onClose={() => setShowPreferences(false)}
        />
      )}

      {/* Profile Modal */}
      {showProfile && (
        <div
          className="auth-modal-overlay"
          onClick={() => setShowProfile(false)}
        >
          <div
            className="profile-modal-container"
            onClick={(event) => event.stopPropagation()}
          >
            <Profile
              modal
              onClose={() => setShowProfile(false)}
            />
          </div>
        </div>
      )}

      {/* Add Property Modal */}
      {showAddProperty && (
        <div
          className="auth-modal-overlay"
          onClick={() => setShowAddProperty(false)}
        >
          <div
            className="add-property-modal-container"
            onClick={(event) => event.stopPropagation()}
          >
            <AddProperty
              modal
              onClose={() => setShowAddProperty(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
