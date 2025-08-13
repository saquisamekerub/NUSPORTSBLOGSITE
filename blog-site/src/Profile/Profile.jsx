import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Profile.css";
import { FaUser } from "react-icons/fa";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";

const Profile = () => {
  const [blogs, setBlogs] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch blogs from the PHP backend
    const fetchBlogs = async () => {
      try {
        const response = await fetch(
          "http://localhost/Information_Assurance/get_blogs.php"
        );
        const data = await response.json();

        if (response.ok) {
          setBlogs(data);
        } else {
          setError(data.message || "Failed to fetch blogs");
        }
      } catch (err) {
        setError("An error occurred while fetching blogs");
      }
    };

    fetchBlogs();
  }, []);

  const handleDelete = async (blogId) => {
    if (window.confirm("Are you sure you want to delete this blog?")) {
      try {
        const response = await fetch(
          `http://localhost/Information_Assurance/delete_blog.php?id=${blogId}`,
          { method: "DELETE" }
        );
        const data = await response.json();

        if (response.ok) {
          // Remove the blog from the UI after successful deletion
          setBlogs(blogs.filter((blog) => blog.id !== blogId));
        } else {
          setError(data.message || "Failed to delete the blog.");
        }
      } catch (err) {
        setError("An error occurred while deleting the blog.");
      }
    }
  };

  const handleEdit = (blogId) => {
    // Navigate to the edit page with the blog ID
    navigate(`/edit-blog/${blogId}`);
  };

  return (
    <>
      <Navbar />
      <div className="profile-page">
        <div className="profile-container">
          {/* Profile Sidebar */}
          <div className="profile-sidebar">
            <div className="profile-image">
              <FaUser className="profile-avatar" />
            </div>
            <h2>Kerub M. Saquisame</h2>
            <p className="about">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam at
              suscipit nunc. Praesent fringilla efficitur mi, non egestas ligula.
            </p>
            <div className="profile-buttons">
             
              <Link
                to={{ pathname: "/Profile/ManageBlog", state: { blogs } }}
                className="manage-blogs-btn"
              >
                <button className="manage-blogs-btn">Manage Blogs</button>
              </Link>
            </div>
          </div>

          {/* Blog Section */}
          <div className="blog-section">
            <h2>My Blogs</h2>
            {error ? (
              <p className="error-message">{error}</p>
            ) : blogs.length > 0 ? (
              <table className="blog-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Subtitle</th>
                    <th>Category</th>
                    <th>Author</th>
                    <th>Date</th>
                    <th>Image</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((blog) => (
                    <tr key={blog.id}>
                      <td>{blog.title}</td>
                      <td>{blog.subtitle}</td>
                      <td>{blog.category}</td>
                      <td>{blog.author}</td>
                      <td>{new Date(blog.date).toLocaleDateString()}</td>
                      <td>
                        {blog.image_url ? (
                          <img
                            src={blog.image_url}
                            alt={blog.title}
                            className="blog-thumbnail"
                          />
                        ) : (
                          "No Image"
                        )}
                      </td>
                      <td>
                        {/* Edit button */}
                        <button
                          className="edit-blog-btn"
                          onClick={() => handleEdit(blog.id)} // Edit the blog
                        >
                          Edit
                        </button>
                        {/* Delete button */}
                        <button
                          className="delete-blog-btn"
                          onClick={() => handleDelete(blog.id)} // Delete the blog
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No blogs available.</p>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Profile;
