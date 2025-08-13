
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate, Link } from "react-router-dom";
import { Container, Row, Col, Button } from "react-bootstrap";
import "boxicons";
import "./Home.css";
import building from "./building.jpg";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";

const Home = () => {
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetching blogs data
  const fetchBlogs = () => {
    fetch("http://localhost/Information_Assurance/get_blogs.php", {
      method: 'GET',  // Explicitly setting GET request
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch blogs.");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Fetched blogs:", data); // Log the fetched data to check image URLs
        setBlogs(data);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching blogs:", error);
        setIsLoading(false);
      });
  };

  // Use useEffect to fetch blogs on component mount
  useEffect(() => {
    fetchBlogs(); // Initial fetch
  }, []);

  return (
    <>
      <Navbar />
      <div className="home-container">
        <main className="main-content">
          {/* Highlight Section */}
          <section className="highlight">
            <Link to="/Blogs/NUBlog">
              <img src={building} alt="building" />
            </Link>
            <div className="highlight-text">
              <Link to="/Blogs/NUBlog">
                <h2>NU SPORTS</h2>
              </Link>
              <p>“Welcome to National University Sports Blog!”</p>
              <small>Nov 27, 2024 </small>
            </div>
          </section>

        </main>
      </div>

      {/* Blog List */}
      <div className="blog-list">
        {isLoading ? (
          <p>Loading blogs...</p>
        ) : blogs.length > 0 ? (
          blogs.map((blog) => (
            <div key={blog.id} className="blog-cards">
              {/* Displaying blog image with fallback to default image */}
              <Link to={`/Blogs/${blog.id}`}>
                <img
                  src={blog.image_url || "/default-image.png"} // Use fallback image if no image_url
                  className="images"
                  alt={blog.title}
                  onError={(e) => (e.target.src = "/default-image.png")} // Fallback on error
                />
              </Link>
              <h2>{blog.title}</h2>
              <p>{blog.subtitle}</p>
              <medium>
                {blog.date} - {blog.author}
              </medium>
            </div>
          ))
        ) : (
          <p>No blogs available.</p>
        )}
      </div>
      <Footer />
    </>
  );
};

export default Home;
