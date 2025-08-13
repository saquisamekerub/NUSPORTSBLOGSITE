import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FaUser } from "react-icons/fa"; // User icon
import "./NavbarAdmin.css";

const Navbar = () => {
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const dropdownRef = useRef(null); // Reference for dropdown

  // Toggle dropdown visibility
  const toggleDropdown = () => {
    setDropdownVisible(!dropdownVisible);
  };

  // Close dropdown when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownVisible(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <nav className="admin-navbar">
      <div className="admin-navbar-logo">
        {/* Wrapping NU SPORTS with Link to navigate to the home page */}
        <span className="sports-text">NU SPORTS</span>
      </div>

      <ul className="admin-navbar-menu">
        <li><Link to="/ManageAccount">Manage Accounts</Link></li>
        <li><Link to="/ManageCategories">Add Category</Link></li>
        <Link to="/PlayerView" className="admin-dropdown-item">
          Admin Player View
        </Link>
        <li><Link to="/UserLogs">UserLogs</Link></li>
        <li><Link to="/AdminTeamStanding">AdminTeamStanding</Link></li>
      </ul>

      <div className="admin-navbar-actions">
        {/* Create Blog button */}
        <Link to="/createblog" className="admin-createblog">
          <button className="admin-create-blog-btn"> Create Blog</button>
        </Link>

        {/* User icon with dropdown */}
        <div className="admin-user-icon-container" ref={dropdownRef}>
          <FaUser className="button admin-user-icon" onClick={toggleDropdown} />
          {dropdownVisible && (
            <div className="admin-dropdown-menu">
              <Link to="/profile" className="admin-dropdown-item">
                Profile
              </Link>
              <Link to="/" className="admin-dropdown-item">
                Logout
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
