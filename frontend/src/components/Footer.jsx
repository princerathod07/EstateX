import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="estatex-footer" id="about">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            EstateX<span>.</span>
          </Link>
          <p>
            Find your place. Make your move. Discover verified listings,
            schedule site visits, and negotiate offers directly with owners.
          </p>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <a href="/#properties">Browse Properties</a>
          <Link to="/saved-properties">Saved Properties</Link>
          <Link to="/transactions">Visits & Offers</Link>
        </div>

        <div className="footer-column">
          <h3>For Owners</h3>
          <Link to="/add-property">List Your Property</Link>
          <Link to="/my-listings">Manage Listings</Link>
          <Link to="/received-inquiries">Received Inquiries</Link>
          <Link to="/dashboard">Owner Dashboard</Link>
        </div>

        <div className="footer-column">
          <h3>Account</h3>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/my-inquiries">My Inquiries</Link>
          <Link to="/profile">Account Settings</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} EstateX. All rights reserved.</p>
        <div className="footer-bottom-links">
          <a href="/#properties">Listings</a>
          <Link to="/dashboard">Workspace</Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;