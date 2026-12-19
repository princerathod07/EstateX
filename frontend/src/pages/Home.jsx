
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
import { useAuth } from "../context/authContext";
import propertyServices from "../services/propertyServices";
import NotificationBell from "../components/NotificationBell";
import FavoriteButton from "../components/FavoriteButton";
import Footer from "../components/Footer";

function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [authModal, setAuthModal] = useState(null);
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search state
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const [selectedPropertyType, setSelectedPropertyType] = useState("");

  const [selectedConfiguration, setSelectedConfiguration] = useState("");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [activeMinPrice, setActiveMinPrice] = useState("");
  const [activeMaxPrice, setActiveMaxPrice] = useState("");

  const PROPERTIES_PER_PAGE = 6;
  const [sortOption, setSortOption] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProperties, setTotalProperties] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  // Fetch properties whenever the active search, filters, or page changes
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");

        // Initialize params BEFORE using them
        const params = {};

        // Search filter
        if (activeSearch.trim()) {
          params.search = activeSearch.trim();
        }

        // Property type filter
        if (selectedPropertyType) {
          params.propertyType = selectedPropertyType;
        }
        if (selectedConfiguration) {
          params.propertyConfiguration = selectedConfiguration;
        }
        // Price filters (Lakhs to INR)
        if (activeMinPrice !== "") {
          params.minPrice = Number(activeMinPrice) * 100000;
        }

        if (activeMaxPrice !== "") {
          params.maxPrice = Number(activeMaxPrice) * 100000;
        }

        params.sort = sortOption;
        params.page = currentPage;
        params.limit = PROPERTIES_PER_PAGE;

        const response = await propertyServices.getAllProperties(params);
        const fetchedProperties = response.data.data || [];
        const pagination = response.data.pagination;

        setProperties(fetchedProperties);
        setTotalProperties(pagination?.total ?? fetchedProperties.length);
        setTotalPages(pagination?.totalPages ?? 1);

        if (pagination?.page && pagination.page !== currentPage) {
          setCurrentPage(pagination.page);
        }
      } catch (err) {
        console.error("Property fetching error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load properties. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [
    activeSearch,
    selectedPropertyType,
    activeMinPrice,
    activeMaxPrice,
    selectedConfiguration,
    sortOption,
    currentPage,
    reloadKey,
  ]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setActiveSearch(searchInput);
  };

 const handleClearSearch = () => {
    setSearchInput("");
    setActiveSearch("");
    setSelectedPropertyType("");

    setMinPrice("");
    setMaxPrice("");
    setActiveMinPrice("");
    setActiveMaxPrice("");
    setSelectedConfiguration("");
    setSortOption("newest");
    setCurrentPage(1);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleApplyPriceFilter = () => {
    const min = minPrice === "" ? "" : Number(minPrice);
    const max = maxPrice === "" ? "" : Number(maxPrice);

    if (
      (min !== "" && (!Number.isFinite(min) || min < 0)) ||
      (max !== "" && (!Number.isFinite(max) || max < 0))
    ) {
      alert("Please enter valid non-negative price values.");
      return;
    }

    if (min !== "" && max !== "" && min > max) {
      alert("Minimum price cannot exceed maximum price.");
      return;
    }

    setCurrentPage(1);
    setActiveMinPrice(min);
    setActiveMaxPrice(max);
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    setCurrentPage(newPage);
    document.getElementById("properties")?.scrollIntoView({ behavior: "smooth" });
  };

  const getVisiblePageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages = new Set([
      1,
      totalPages,
      currentPage - 1,
      currentPage,
      currentPage + 1,
    ]);

    return [...pages]
      .filter((pageNum) => pageNum >= 1 && pageNum <= totalPages)
      .sort((a, b) => a - b);
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="site-nav">
        <Link to="/" className="brand">
          EstateX<span style={{ color: "#c5a878" }}>.</span>
        </Link>

        {isAuthenticated && (
          <span className="hero-tag">
            Welcome back, {user?.name?.split(" ")[0] || "User"}!
          </span>
        )}

        <div className="nav-links">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link to="/">Home</Link>
              <a href="#about">About</a>
              <Link to={user?.role === "ADMIN" ? "/admin" : "/dashboard"}>
                Dashboard
              </Link>

              <button className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/">Home</Link>
              <a href="#about">About</a>

              <button
                type="button"
                className="nav-auth-link"
                onClick={() => setAuthModal("login")}
              >
                Login
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setAuthModal("register")}
              >
                Get Started
              </button>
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
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setAuthModal("login")}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Property Listings Section */}
      <section className="property-section" id="properties">
        <div className="property-section-header">
          <div>
            <span className="hero-tag">EXPLORE ESTATEX</span>
            <h2>Discover Properties</h2>
            <p>
              Find your perfect property from our latest listings.
            </p>
          </div>

          <span className="property-count">
            {totalProperties}{" "}
            {totalProperties === 1 ? "Property" : "Properties"}
          </span>
        </div>

        {/* Search Bar */}
        <form className="property-search-form" onSubmit={handleSearch}>
          <input
            type="text"
            className="property-search-input"
            placeholder="Search by property name, city, state or address..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />

          <button type="submit" className="btn btn-primary">
            Search
          </button>

          {(
            searchInput ||
            activeSearch ||
            selectedPropertyType ||
            selectedConfiguration ||
            minPrice !== "" ||
            maxPrice !== "" ||
            activeMinPrice !== "" ||
            activeMaxPrice !== "" ||
            sortOption !== "newest"
          ) && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClearSearch}
            >
              Clear All Filters
            </button>
          )}
        </form>

        {activeSearch && (
          <p className="search-result-label">
            Search results for: <strong>{activeSearch}</strong>
          </p>
        )}
        <div className="property-filter-container">

          {/* Property Type Filter */}
          <div className="filter-field">
            <label htmlFor="propertyType">Property Type:</label>

            <select
              id="propertyType"
              value={selectedPropertyType}
              onChange={(e) => {
                setSelectedPropertyType(e.target.value);
                setCurrentPage(1);
              }}
              className="property-filter-select"
            >
              <option value="">All Property Types</option>
              <option value="APARTMENT">Apartment</option>
              <option value="HOUSE">House</option>
              <option value="VILLA">Villa</option>
              <option value="PLOT">Plot</option>
              <option value="COMMERCIAL">Commercial</option>
            </select>
          </div>

          {/* Price Range Filter */}
          <div className="property-price-filter">
            <div className="price-filter-field">
              <label htmlFor="minPrice">Min Price (Lakhs)</label>
              <input
                id="minPrice"
                type="number"
                min="0"
                placeholder="e.g. 50"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            <div className="price-filter-field">
              <label htmlFor="maxPrice">Max Price (Lakhs)</label>
              <input
                id="maxPrice"
                type="number"
                min="0"
                placeholder="e.g. 100"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleApplyPriceFilter}
            >
              Apply
            </button>
          </div>
          {/* Property Configuration Filter */}
          <div className="configuration-filter">
            <label htmlFor="propertyConfiguration">
              Configuration:
            </label>

            <select
              id="propertyConfiguration"
              value={selectedConfiguration}
              onChange={(e) => {
                setSelectedConfiguration(e.target.value);
                setCurrentPage(1);
              }}
              className="property-filter-select"
            >
              <option value="">All Configurations</option>
              <option value="1 BHK">1 BHK</option>
              <option value="2 BHK">2 BHK</option>
              <option value="3 BHK">3 BHK</option>
              <option value="4 BHK">4 BHK</option>
              <option value="5+ BHK">5+ BHK</option>
              <option value="Studio">Studio</option>
              <option value="1 RK">1 RK</option>
            </select>
          </div>

          {/* Sorting Filter */}
          <div className="sorting-filter">
            <label htmlFor="sortProperties">Sort By:</label>

            <select
              id="sortProperties"
              value={sortOption}
              onChange={(e) => {
                setSortOption(e.target.value);
                setCurrentPage(1);
              }}
              className="property-filter-select"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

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
              type="button"
              className="btn btn-primary"
              onClick={() => setReloadKey((prev) => prev + 1)}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && properties.length === 0 && (
          <div className="property-message">
            <h3>
              {activeSearch
                ? "No Matching Properties Found"
                : "No Properties Available Yet"}
            </h3>

            <p>
              {activeSearch
                ? "Try another property name or location."
                : "New property listings will appear here. Check back soon!"}
            </p>

            {activeSearch && (
              <button
                className="btn btn-primary"
                onClick={handleClearSearch}
              >
                Show All Properties
              </button>
            )}
          </div>
        )}

        {/* Property Cards */}
        {!loading && !error && properties.length > 0 && (
          <div className="property-grid">
            {properties.map((property) => (
              <div className="property-card" key={property._id}>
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

                  {/* Favourite Star Button */}
                  {property.status === "AVAILABLE" && (
                    <FavoriteButton propertyId={property._id} />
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
                    {property.propertyConfiguration !== "Not Applicable" && (
                      <span>{property.propertyConfiguration}</span>
                    )}

                    <span>
                      {property.area}{" "}
                      {property.areaUnit === "SQ_FT" ? "sq. ft." : "sq. m."}
                    </span>
                  </div>

                  <p className="property-description line-clamp-2">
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

        {/* Pagination Controls */}
        {!loading && !error && properties.length > 0 && totalPages > 1 && (
          <div className="pagination-wrapper" aria-label="Property pagination">
            <p className="pagination-summary">
              Showing {(currentPage - 1) * PROPERTIES_PER_PAGE + 1}–
              {Math.min(currentPage * PROPERTIES_PER_PAGE, totalProperties)} of{" "}
              {totalProperties} properties
            </p>

            <div className="pagination-controls">
              <button
                type="button"
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                ← Previous
              </button>

              {getVisiblePageNumbers().map((pageNum, index, list) => {
                const prevPage = list[index - 1];
                const showEllipsis = prevPage && pageNum - prevPage > 1;

                return (
                  <React.Fragment key={pageNum}>
                    {showEllipsis && (
                      <span className="pagination-ellipsis">…</span>
                    )}
                    <button
                      type="button"
                      className={`pagination-btn ${
                        currentPage === pageNum ? "active" : ""
                      }`}
                      onClick={() => handlePageChange(pageNum)}
                      aria-current={currentPage === pageNum ? "page" : undefined}
                    >
                      {pageNum}
                    </button>
                  </React.Fragment>
                );
              })}

              <button
                type="button"
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </section>

      <Footer />
      {authModal && (
        <div
          className="auth-modal-overlay"
          onClick={() => setAuthModal(null)}
        >
          <div
            className="auth-modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            {authModal === "login" ? (
              <Login
                modal
                onClose={() => setAuthModal(null)}
                onSwitch={() => setAuthModal("register")}
              />
            ) : (
              <Register
                modal
                onClose={() => setAuthModal(null)}
                onSwitch={() => setAuthModal("login")}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
