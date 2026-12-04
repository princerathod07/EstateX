import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Users,
  UserCheck,
  UserX,
  Building2,
  CheckCircle,
  Home,
  Flag,
  Clock,
  MessageSquare,
  CalendarDays,
  Handshake,
  Search,
  RefreshCw,
  ChevronDown,
  Settings,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/authContext";
import adminServices from "../services/adminServices";
import NotificationBell from "../components/NotificationBell";
import Profile from "./profile";

const VALID_SECTIONS = ["overview", "users", "reports"];

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSection = searchParams.get("section");
  const [activeSection, setActiveSection] = useState(
    VALID_SECTIONS.includes(initialSection) ? initialSection : "overview"
  );
  const [showProfile, setShowProfile] = useState(false);

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [userStatus, setUserStatus] = useState("all");
  const [reportStatus, setReportStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const section = searchParams.get("section");
    if (VALID_SECTIONS.includes(section)) {
      setActiveSection(section);
    }
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const handleSectionChange = (section) => {
    setActiveSection(section);
    setSearchParams({ section });
    setError("");
    setSuccess("");
  };

  const loadDashboard = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const response = await adminServices.getDashboard();
      setStats(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      setUsersLoading(true);
      setError("");

      const response = await adminServices.getUsers({
        search: debouncedSearch,
        status: userStatus,
      });

      setUsers(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch users."
      );
    } finally {
      setUsersLoading(false);
    }
  }, [debouncedSearch, userStatus]);

  const loadReports = useCallback(async () => {
    try {
      setReportsLoading(true);
      setError("");

      const response = await adminServices.getReports({
        status: reportStatus,
      });

      setReports(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch property reports."
      );
    } finally {
      setReportsLoading(false);
    }
  }, [reportStatus]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (activeSection === "users") {
      loadUsers();
    }
  }, [activeSection, loadUsers]);

  useEffect(() => {
    if (activeSection === "reports") {
      loadReports();
    }
  }, [activeSection, loadReports]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const handleUserStatus = async (account) => {
    const nextStatus = !account.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${account.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setActionId(account._id);
      setError("");
      setSuccess("");

      await adminServices.updateUserStatus(
        account._id,
        nextStatus
      );

      setUsers((previous) =>
        previous.map((item) =>
          item._id === account._id
            ? { ...item, isActive: nextStatus }
            : item
        )
      );

      setSuccess(
        `${account.name}'s account ${
          nextStatus ? "activated" : "deactivated"
        } successfully.`
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update user status."
      );
    } finally {
      setActionId("");
    }
  };

  const handleReportStatus = async (reportId, status) => {
    try {
      setActionId(reportId);
      setError("");
      setSuccess("");

      await adminServices.updateReportStatus(
        reportId,
        status
      );

      setReports((previous) =>
        previous.map((report) =>
          report._id === reportId
            ? { ...report, status }
            : report
        )
      );

      setSuccess("Report status updated successfully.");

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update report status."
      );
    } finally {
      setActionId("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price) => {
    if (price == null) return "Price unavailable";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getReasonLabel = (reason) => {
    const labels = {
      FAKE_LISTING: "Fake listing",
      MISLEADING_INFORMATION: "Misleading information",
      DUPLICATE_LISTING: "Duplicate listing",
      SUSPICIOUS_ACTIVITY: "Suspicious activity",
      INAPPROPRIATE_CONTENT: "Inappropriate content",
      OTHER: "Other",
    };

    return labels[reason] || reason;
  };

  if (loading) {
    return (
      <div className="dashboard-status">
        <div className="dashboard-loader" />
        <p>Loading your EstateX admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      {/* Top Navigation (matching User Dashboard) */}
      <header className="user-dashboard-header">
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        <div className="dashboard-header-actions">
          <div className="dashboard-preference-actions">
            <NotificationBell />

            <button
              type="button"
              className="admin-refresh-button"
              onClick={() => {
                if (activeSection === "overview") loadDashboard();
                if (activeSection === "users") loadUsers();
                if (activeSection === "reports") loadReports();
              }}
              disabled={loading || usersLoading || reportsLoading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          <div className="dashboard-user-menu">
            <details className="profile-dropdown">
              <summary className="profile-dropdown-trigger">
                <div className="profile-avatar">
                  {user?.name
                    ?.split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0].toUpperCase())
                    .join("") || "A"}
                </div>

                <div className="dashboard-user-name">
                  <strong>{user?.name || "Administrator"}</strong>
                  <span>{user?.role || "ADMIN"}</span>
                </div>

                <ChevronDown size={16} />
              </summary>

              <div className="profile-dropdown-menu">
                <button
                  type="button"
                  onClick={() => {
                    navigate("/");
                  }}
                >
                  <Home size={16} />
                  Home
                </button>

                <button
                  type="button"
                  onClick={(event) => {
                    event.currentTarget.closest("details").open = false;
                    setShowProfile(true);
                  }}
                >
                  <Settings size={16} />
                  Account Settings
                </button>

                <div className="profile-dropdown-divider" />

                <button
                  type="button"
                  className="logout-menu-item"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </details>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="dashboard-main">
        {/* Welcome Header */}
        <section className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">ESTATEX ADMINISTRATION</p>

            <h1>
              Welcome back, {user?.name?.split(" ")[0] || "Admin"}!
            </h1>

            <p>
              Monitor platform activity, manage user accounts, and review property reports.
            </p>
          </div>
        </section>

        {/* Section Switcher */}
        <div className="workspace-switch">
          <button
            type="button"
            className={
              activeSection === "overview"
                ? "workspace-tab selected"
                : "workspace-tab"
            }
            onClick={() => handleSectionChange("overview")}
          >
            Overview
          </button>

          <button
            type="button"
            className={
              activeSection === "users"
                ? "workspace-tab selected"
                : "workspace-tab"
            }
            onClick={() => handleSectionChange("users")}
          >
            User Management
          </button>

          <button
            type="button"
            className={
              activeSection === "reports"
                ? "workspace-tab selected"
                : "workspace-tab"
            }
            onClick={() => handleSectionChange("reports")}
          >
            Property Reports
          </button>
        </div>

        {/* Workspace Heading */}
        <section className="workspace-heading">
          <h2>
            {activeSection === "overview"
              ? "Platform Overview"
              : activeSection === "users"
              ? "User Management"
              : "Property Reports"}
          </h2>

          <p>
            {activeSection === "overview"
              ? "A summary of users, listings, reports, and marketplace activity."
              : activeSection === "users"
              ? "Search and activate or deactivate registered user accounts."
              : "Review and resolve property reports submitted by users."}
          </p>
        </section>

        {error && (
          <div className="admin-alert admin-alert-error">{error}</div>
        )}

        {success && (
          <div className="admin-alert admin-alert-success">{success}</div>
        )}

        {/* OVERVIEW SECTION */}
        {activeSection === "overview" && stats && (
          <>
            <section className="dashboard-stats">
              <StatCard
                icon={<Users size={19} />}
                label="Total Users"
                value={stats.users?.total}
                subtitle="Registered user accounts"
              />

              <StatCard
                icon={<UserCheck size={19} />}
                label="Active Users"
                value={stats.users?.active}
                subtitle="Currently active accounts"
              />

              <StatCard
                icon={<UserX size={19} />}
                label="Inactive Users"
                value={stats.users?.inactive}
                subtitle="Deactivated accounts"
              />
            </section>

            <section className="dashboard-stats">
              <StatCard
                icon={<Building2 size={19} />}
                label="Total Properties"
                value={stats.properties?.total}
                subtitle="All listed properties"
              />

              <StatCard
                icon={<CheckCircle size={19} />}
                label="Available Properties"
                value={stats.properties?.available}
                subtitle="Open on marketplace"
              />

              <StatCard
                icon={<Home size={19} />}
                label="Sold Properties"
                value={stats.properties?.sold}
                subtitle="Completed property sales"
              />
            </section>

            <section className="dashboard-stats">
              <StatCard
                icon={<Flag size={19} />}
                label="Total Reports"
                value={stats.reports?.total}
                subtitle="All submitted reports"
              />

              <StatCard
                icon={<Clock size={19} />}
                label="Pending Reports"
                value={stats.reports?.pending}
                subtitle="Awaiting admin review"
              />

              <StatCard
                icon={<MessageSquare size={19} />}
                label="Total Inquiries"
                value={stats.inquiries}
                subtitle="Buyer-owner inquiries"
              />

              <StatCard
                icon={<CalendarDays size={19} />}
                label="Site Visits"
                value={stats.siteVisits}
                subtitle="Scheduled property visits"
              />

              <StatCard
                icon={<Handshake size={19} />}
                label="Offers"
                value={stats.offers}
                subtitle="Purchase offers submitted"
              />
            </section>

            <section className="dashboard-actions-section">
              <h2>Quick Actions</h2>
              <p>Jump directly to administrative tasks on EstateX.</p>

              <div className="dashboard-actions-grid">
                <div className="dashboard-action-card">
                  <h3>Manage Users</h3>
                  <p>
                    Search registered users and activate or deactivate accounts.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleSectionChange("users")}
                  >
                    User Management →
                  </button>
                </div>

                <div className="dashboard-action-card">
                  <h3>Review Property Reports</h3>
                  <p>
                    Inspect flagged listings and mark reports reviewed, resolved, or dismissed.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleSectionChange("reports")}
                  >
                    Property Reports →
                  </button>
                </div>

                <div className="dashboard-action-card">
                  <h3>Browse Marketplace</h3>
                  <p>
                    View the live public property listings as seen by visitors.
                  </p>
                  <Link to="/" className="btn btn-primary">
                    Explore Properties →
                  </Link>
                </div>

                <div className="dashboard-action-card">
                  <h3>Account Settings</h3>
                  <p>
                    View your administrator profile details and update your info.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setShowProfile(true)}
                  >
                    Manage Profile →
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* USERS SECTION */}
        {activeSection === "users" && (
          <section className="admin-data-section">
            <div className="admin-section-heading">
              <div>
                <h2>Registered Users</h2>
                <p>Manage user accounts on EstateX.</p>
              </div>

              <span className="admin-result-count">
                {users.length} users
              </span>
            </div>

            <div className="admin-filters">
              <div className="admin-search">
                <Search size={18} />
                <input
                  type="search"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={userStatus}
                onChange={(event) => setUserStatus(event.target.value)}
              >
                <option value="all">All Users</option>
                <option value="active">Active Users</option>
                <option value="inactive">Inactive Users</option>
              </select>
            </div>

            {usersLoading ? (
              <p className="admin-empty">Loading users...</p>
            ) : users.length === 0 ? (
              <p className="admin-empty">No users found.</p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((account) => (
                      <tr key={account._id}>
                        <td>
                          <strong>{account.name}</strong>
                        </td>

                        <td>{account.email}</td>

                        <td>{formatDate(account.createdAt)}</td>

                        <td>
                          <span
                            className={`admin-status ${
                              account.isActive
                                ? "status-active"
                                : "status-inactive"
                            }`}
                          >
                            {account.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className={`admin-action-button ${
                              account.isActive ? "deactivate" : "activate"
                            }`}
                            disabled={actionId === account._id}
                            onClick={() => handleUserStatus(account)}
                          >
                            {actionId === account._id
                              ? "Updating..."
                              : account.isActive
                              ? "Deactivate"
                              : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* REPORTS SECTION */}
        {activeSection === "reports" && (
          <section className="admin-data-section">
            <div className="admin-section-heading">
              <div>
                <h2>Property Reports</h2>
                <p>Review reports submitted by EstateX users.</p>
              </div>

              <span className="admin-result-count">
                {reports.length} reports
              </span>
            </div>

            <div className="admin-filters">
              <select
                value={reportStatus}
                onChange={(event) => setReportStatus(event.target.value)}
              >
                <option value="all">All Reports</option>
                <option value="PENDING">Pending</option>
                <option value="REVIEWED">Reviewed</option>
                <option value="RESOLVED">Resolved</option>
                <option value="DISMISSED">Dismissed</option>
              </select>
            </div>

            {reportsLoading ? (
              <p className="admin-empty">Loading reports...</p>
            ) : reports.length === 0 ? (
              <p className="admin-empty">No property reports found.</p>
            ) : (
              <div className="admin-reports-list">
                {reports.map((report) => (
                  <article className="admin-report" key={report._id}>
                    <div className="admin-report-header">
                      <div>
                        <span className="admin-report-reason">
                          {getReasonLabel(report.reason)}
                        </span>

                        <h3>
                          {report.property?.title ||
                            "Property no longer exists"}
                        </h3>
                      </div>

                      <span
                        className={`admin-status report-${report.status?.toLowerCase()}`}
                      >
                        {report.status}
                      </span>
                    </div>

                    <div className="admin-report-details">
                      <p>
                        <strong>Reporter:</strong>{" "}
                        {report.reporter?.name || "Unknown"} (
                        {report.reporter?.email || "Unavailable"})
                      </p>

                      <p>
                        <strong>Owner:</strong>{" "}
                        {report.owner?.name || "Unknown"} (
                        {report.owner?.email || "Unavailable"})
                      </p>

                      <p>
                        <strong>Reported:</strong>{" "}
                        {formatDate(report.createdAt)}
                      </p>

                      {report.property && (
                        <>
                          <p>
                            <strong>Location:</strong>{" "}
                            {report.property.city}, {report.property.state}
                          </p>

                          <p>
                            <strong>Price:</strong>{" "}
                            {formatPrice(report.property.price)}
                          </p>

                          <p>
                            <strong>Property status:</strong>{" "}
                            {report.property.status}
                          </p>
                        </>
                      )}

                      <p>
                        <strong>Description:</strong>{" "}
                        {report.description || "No additional details provided."}
                      </p>
                    </div>

                    <div className="admin-report-actions">
                      {report.status === "PENDING" && (
                        <button
                          type="button"
                          className="admin-action-button review"
                          disabled={actionId === report._id}
                          onClick={() =>
                            handleReportStatus(report._id, "REVIEWED")
                          }
                        >
                          Mark Reviewed
                        </button>
                      )}

                      {["PENDING", "REVIEWED"].includes(report.status) && (
                        <>
                          <button
                            type="button"
                            className="admin-action-button resolve"
                            disabled={actionId === report._id}
                            onClick={() =>
                              handleReportStatus(report._id, "RESOLVED")
                            }
                          >
                            Resolve
                          </button>

                          <button
                            type="button"
                            className="admin-action-button dismiss"
                            disabled={actionId === report._id}
                            onClick={() =>
                              handleReportStatus(report._id, "DISMISSED")
                            }
                          >
                            Dismiss
                          </button>
                        </>
                      )}

                      {actionId === report._id && <span>Updating...</span>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Footer */}
        <footer className="dashboard-footer">
          EstateX · Administration Workspace
        </footer>
      </main>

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
            <Profile modal onClose={() => setShowProfile(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, subtitle }) {
  return (
    <div className="dashboard-stat-card">
      <div className="stat-card-top">
        <span>{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <h3>{value ?? 0}</h3>
      <p>{subtitle}</p>
    </div>
  );
}

export default AdminDashboard;