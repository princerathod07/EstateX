import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import propertyServices from "../services/propertyServices";

function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all available properties
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await propertyServices.getAllProperties();
        setProperties(response.data.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load properties. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  // Format price in Indian currency
  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="site-nav">
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        <h1 className="hero-tag">
          Welcome back, {user?.name?.split(" ")[0] || "User"}!
        </h1>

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

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            YOUR PROPERTY JOURNEY STARTS HERE
          </span>

          <h1>
            Find a place
            <br />
            you'll love to <span>call home.</span>
          </h1>

          <p className="hero-description">
            Discover properties, connect with owners and find
            opportunities that match your lifestyle. A smarter
            way to experience real estate.
          </p>

          <div className="hero-actions">
            <a href="#properties" className="btn btn-primary">
              Explore Properties →
            </a>

            {!isAuthenticated && (
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Property Listings Section */}
      <section className="property-section" id="properties">
        <div className="property-section-header">
          <div>
            <span className="hero-tag">EXPLORE ESTATEX</span>
            <h2>Discover Our Properties</h2>
            <p>
              Find your perfect property from our latest listings.
            </p>
          </div>

          <span className="property-count">
            {properties.length} Properties
          </span>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="property-message">
            Loading properties...
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="property-message">
            <p>{error}</p>

            <button
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && properties.length === 0 && (
          <div className="property-message">
            <h3>No Properties Available Yet</h3>
            <p>
              New property listings will appear here.
              Check back soon!
            </p>
          </div>
        )}

        {/* Property Cards */}
        {!loading && !error && properties.length > 0 && (
          <div className="property-grid">
            {properties.map((property) => (
              <div className="property-card" key={property._id}>
                {/* Property Image */}
                <div className="property-image-placeholder">
                  {property.images && property.images.length > 0 ? (
                    <img
                      src={property.images[0].url}
                      alt={property.title}
                      className="property-card-image"
                      loading="lazy"
                    />
                  ) : (
                    <span>Property Image</span>
                  )}
                </div>

                <div className="property-card-content">
                  <span className="property-type">
                    {property.propertyType}
                  </span>

                  <h3>{property.title}</h3>

                  <p className="property-location">
                    {property.city}, {property.state}
                  </p>

                  <h2 className="property-price">
                    {formatPrice(property.price)}
                  </h2>

                  <div className="property-details">
                    {property.propertyConfiguration !==
                      "Not Applicable" && (
                      <span>
                        {property.propertyConfiguration}
                      </span>
                    )}

                    <span>
                      {property.area}{" "}
                      {property.areaUnit === "SQ_FT"
                        ? "sq. ft."
                        : "sq. m."}
                    </span>
                  </div>

                  <p className="property-description">
                    {property.description}
                  </p>

                  <Link
                    to={`/property/${property._id}`}
                    className="btn btn-primary property-view-btn"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* EstateX Footer */}
      <footer className="estatex-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              EstateX<span>.</span>
            </Link>

            <p>
              Find your place. Make your move.
              Discover properties, connect with owners,
              and make smarter real estate decisions.
            </p>
          </div>

          <div className="footer-column">
            <h3>Support</h3>
            <Link to="/">Help Center</Link>
            <Link to="/">Contact Us</Link>
            <Link to="/">FAQs</Link>
            <Link to="/">Report an Issue</Link>
          </div>

          <div className="footer-column">
            <h3>Discover</h3>
            <Link to="/">Browse Properties</Link>
            <Link to="/">Popular Locations</Link>
            <Link to="/">Property Types</Link>
            <Link to="/">Latest Listings</Link>
          </div>

          <div className="footer-column">
            <h3>For Property Owners</h3>
            <Link to="/add-property">List Your Property</Link>
            <Link to="/my-listings">Manage Listings</Link>
            <Link to="/dashboard">Owner Dashboard</Link>
          </div>

          <div className="footer-column">
            <h3>About EstateX</h3>
            <Link to="/">About Us</Link>
            <Link to="/">Our Mission</Link>
            <Link to="/">Careers</Link>
            <Link to="/">How It Works</Link>
          </div>

          <div className="footer-column">
            <h3>Terms & Policies</h3>
            <Link to="/">Privacy Policy</Link>
            <Link to="/">Terms of Service</Link>
            <Link to="/">Cookie Policy</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} EstateX. All rights reserved.
          </p>

          <div className="footer-bottom-links">
            <Link to="/">Privacy</Link>
            <Link to="/">Terms</Link>
            <Link to="/">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
