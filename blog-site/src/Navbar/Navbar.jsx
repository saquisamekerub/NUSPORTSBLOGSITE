import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FaUser } from "react-icons/fa"; // User icon
import "./Navbar.css";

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
    <nav className="navbar">
      <div className="navbar-logo">
        {/* Wrapping NU SPORTS with Link to navigate to the home page */}
        <Link to="/Home" className="navbar-home-link">
          <span className="sports-text">NU SPORTS</span>
        </Link>
      </div>


      
      <div className="navbar-links">
      </div>



        {/* Create Blog button */}
        <Link to="/createblog" className="createblog">
          <button className="create-blog-btn">+ Create Blog</button>
        </Link>

        {/* User icon with dropdown */}
        <div className="user-icon-container" ref={dropdownRef}>
          <FaUser className="button user-icon" onClick={toggleDropdown} />
          {dropdownVisible && (
            <div className="dropdown-menu">
              <Link to="/profile" className="dropdown-item">
                Profile
              </Link>
              <Link to="/PlayerProfile" className="dropdown-item">
                Player Profile
              </Link>
              <Link to="/TeamStandings" className="dropdown-item">
                Team Standings
              </Link>
              <Link to="/" className="dropdown-item">
                Logout
              </Link>
            </div>
          )}
        </div>
    </nav>
  );
};

export default Navbar;
