import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function Dashboard() {
    const { user, loading, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    if (loading) return null;
    if (!isAuthenticated) return <Navigate to="/login" replace />;
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="dashboard-page">

      {/* Header */}
      <nav className="site-nav" style={{ margin: "-55px -8% 45px" }}>
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <span>Dashboard</span>

          <button
            className="btn btn-secondary"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Welcome section */}
      <div>
        <span className="hero-tag">YOUR PERSONAL SPACE</span>

        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "38px",
          marginBottom: "8px"
        }}>
          Welcome, {user?.name || "User"}!
        </h1>

        <p style={{ color: "#758078" }}>
          Manage your property journey from one place.
        </p>

        <p style={{ color: "#758078", fontSize: "13px" }}>
          Account type: {user?.role || "USER"}
        </p>
      </div>

      {/* Dashboard statistics */}
      <div className="stats-section" style={{ padding: "30px 0" }}>
        <div className="stat-card">
          <h3>0</h3>
          <p>Saved Properties</p>
        </div>

        <div className="stat-card">
          <h3>0</h3>
          <p>My Inquiries</p>
        </div>

        <div className="stat-card">
          <h3>0</h3>
          <p>Notifications</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="dashboard-card">
        <h2 style={{ marginTop: 0 }}>Quick Actions</h2>

        <div className="hero-actions">
          <Link to="/" className="btn btn-primary">
            Explore Properties →
          </Link>

          <button className="btn btn-secondary">
            View My Profile
          </button>
        </div>
      </div>

      {/* Recent activity */}
      <div className="dashboard-card">
        <h2 style={{ marginTop: 0 }}>Recent Activity</h2>

        <p style={{ color: "#758078" }}>
          Your recent property activities will appear here.
        </p>
      </div>

    </div>
  );
}

export default Dashboard;
