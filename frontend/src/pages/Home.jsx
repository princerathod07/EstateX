
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="site-nav">
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <a href="#about">About</a>

          {isAuthenticated ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <button
                className="btn btn-secondary"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero section */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            YOUR PROPERTY JOURNEY STARTS HERE
          </span>

          <h1>
            Find a place<br />
            you'll love to <span>call home.</span>
          </h1>

          <p className="hero-description">
            Discover properties, connect with owners and find
            opportunities that match your lifestyle. A smarter
            way to experience real estate.
          </p>

          <div className="hero-actions">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary">
                  Explore Properties →
                </Link>

                <Link to="/login" className="btn btn-secondary">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-panel">
          <h3 style={{ marginTop: 0 }}>
            {isAuthenticated
              ? `Welcome back, ${user?.name || "User"}!`
              : "Your next move starts here."}
          </h3>

          <p style={{ color: "#758078", fontSize: "14px" }}>
            {isAuthenticated
              ? "Continue managing your real estate activities with EstateX."
              : "Create an account to discover properties and connect with property owners."}
          </p>

          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary">
              Open Dashboard →
            </Link>
          ) : (
            <Link to="/register" className="btn btn-primary">
              Get Started Today →
            </Link>
          )}
        </div>
      </section>

      {/* About section */}
      <section className="stats-section" id="about">
        <div className="stat-card">
          <h3>Discover</h3>
          <p>Explore properties that fit your requirements.</p>
        </div>

        <div className="stat-card">
          <h3>Connect</h3>
          <p>Communicate directly with property owners.</p>
        </div>

        <div className="stat-card">
          <h3>Manage</h3>
          <p>Manage your real estate activities in one place.</p>
        </div>
      </section>
    </div>
  );
}

export default Home;
