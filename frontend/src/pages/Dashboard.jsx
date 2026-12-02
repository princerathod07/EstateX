import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import Profile from "./profile";
import AddProperty from "./AddProperty";
import BuyerPreferencesModal from "../components/BuyerPreferencesModal";
import NotificationBell from "../components/NotificationBell";

function Dashboard() {
  const { user, loading, refreshUser, logout } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("buyer");

  const [showPreferences, setShowPreferences] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isBuyer = activeSection === "buyer";

  useEffect(() => {
  const loadDashboard = async () => {
    try {
      setDashboardError("");
      setRefreshing(true);
      await refreshUser();
    } catch (error) {
      setDashboardError(
        error.response?.data?.message || "Unable to load dashboard information."
      );
    } finally {
      setRefreshing(false);
    }
  };

  if (!loading && user) {
    loadDashboard();
  }
}, [loading]);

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

        <section className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">ESTATEX WORKSPACE</p>
            <h1>Welcome back, {user?.name?.split(" ")[0] || "User"}!</h1>
            <p>Manage your real estate activities in one place.</p>
          </div>
        </section>

        {/* Buyer / Owner Switch */}
        <div className="workspace-switch">
          <button
            className={isBuyer ? "workspace-tab selected" : "workspace-tab"}
            onClick={() => setActiveSection("buyer")}
          >
            Buyer Workspace
          </button>

          <button
            className={!isBuyer ? "workspace-tab selected" : "workspace-tab"}
            onClick={() => setActiveSection("owner")}
          >
            Owner Workspace
          </button>
        </div>

        {/* Workspace Heading */}
        <section className="workspace-heading">
          <h2>{isBuyer ? "Buyer Overview" : "Owner Overview"}</h2>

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
                <h3>0</h3>
                <p>Your favourite properties</p>
              </div>

              <div className="dashboard-stat-card">
                <span>My Inquiries</span>
                <h3>0</h3>
                <p>Properties you've contacted</p>
              </div>

              <div className="dashboard-stat-card">
                <span>Site Visits</span>
                <h3>0</h3>
                <p>Your scheduled visits</p>
              </div>
            </>
          ) : (
            <>
              <div className="dashboard-stat-card">
                <span>My Listings</span>
                <h3>0</h3>
                <p>Properties you've listed</p>
              </div>

              <div className="dashboard-stat-card">
                <span>Received Inquiries</span>
                <h3>0</h3>
                <p>Interested potential buyers</p>
              </div>

              <div className="dashboard-stat-card">
                <span>Active Offers</span>
                <h3>0</h3>
                <p>Offers on your properties</p>
              </div>
            </>
          )}
        </section>

        
        {/* Workspace Actions */}
        <section className="dashboard-actions-section">
          <h2>{isBuyer ? "Buyer Actions" : "Owner Actions"}</h2>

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
                  <p>Discover properties that match your requirements.</p>
                  <Link to="/" className="btn btn-primary">
                    Explore Properties →
                  </Link>
                </div>

                <div className="dashboard-action-card">
                  <h3>Saved Properties</h3>
                  <p>Access your favourite property listings.</p>
                  <span>Coming in Module 12 →</span>
                </div>

                <div className="dashboard-action-card">
                  <h3>My Inquiries</h3>
                  <p>Track your property inquiries and responses.</p>
                  <span>Coming in Module 13 →</span>
                </div>

                <div className="dashboard-action-card">
                  <h3>Scheduled Visits</h3>
                  <p>Manage your upcoming property visits.</p>
                  <span>Coming in Module 15 →</span>
                </div>
              </>
            ) : (
              <>
                <div className="dashboard-action-card">
                  <h3>Add New Property</h3>
                  <p>Create a new property listing on EstateX.</p>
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
                  <p>View and manage all your listed properties.</p>
                  <Link to="/my-listings" className="btn btn-primary">
                    My Listings →
                  </Link>
                </div>

                <div className="dashboard-action-card">
                  <h3>Received Inquiries</h3>
                  <p>Connect with interested property buyers.</p>
                  <span>Coming in Module 13 →</span>
                </div>

                <div className="dashboard-action-card">
                  <h3>Manage Offers</h3>
                  <p>Review and manage offers on your properties.</p>
                  <span>Coming in Module 15 →</span>
                </div>
              </>
            )}
          </div>
        </section>


        {/* Recent Activity */}
        <section className="dashboard-content-card">
          <h2>Recent Activity</h2>

          <p>
            Your recent {isBuyer ? "property interests" : "listing activities"} will appear here.
          </p>

          <div className="empty-activity">
            No recent activity yet.
          </div>
        </section>

        <footer className="dashboard-footer">
          EstateX · Your smarter real estate experience
        </footer>

      </main>
      {showPreferences && user?.role === "USER" && (
        <BuyerPreferencesModal
          onClose={() => setShowPreferences(false)}
        />
      )}
      {showProfile && (
        <div
          className="auth-modal-overlay"
          onClick={() => setShowProfile(false)}
        >
          <div
            className="profile-modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            <Profile
              modal
              onClose={() => setShowProfile(false)}
            />
          </div>
        </div>
      )}

      {showAddProperty && (
        <div
          className="auth-modal-overlay"
          onClick={() => setShowAddProperty(false)}
        >
          <div
            className="add-property-modal-container"
            onClick={(e) => e.stopPropagation()}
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
