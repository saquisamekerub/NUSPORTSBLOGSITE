import React, { useEffect, useState } from "react";
import Navbar from "../Navbar/Navbar";
import "./ManageBlog.css";

const ManageBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [filter, setFilter] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch blogs
  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      try {
        const response = await fetch("http://localhost/Information_Assurance/fetch_blogs.php");
        const data = await response.json();
        
        console.log(data); // Log the response data to check if category is present
        
        if (data.status === "success") {
          setBlogs(data.blogs);
        } else {
          setError(data.message || "Failed to fetch blogs");
        }
      } catch (err) {
        setError("An error occurred while fetching blogs");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Filter blogs
  const filteredBlogs = blogs.filter((blog) => {
    return (
      blog.title.toLowerCase().includes(filter.toLowerCase()) &&
      (selectedCategory ? blog.category === selectedCategory : true)
    );
  });

  // Handle delete blog
  const handleDelete = async (blogId) => {
    if (window.confirm("Are you sure you want to delete this blog?")) {
      try {
        const response = await fetch(
          `http://localhost/Information_Assurance/delete_blog.php?id=${blogId}`,
          { method: "DELETE" }
        );
        const data = await response.json();

        if (data.status === "success") {
          setBlogs((prevBlogs) => prevBlogs.filter((blog) => blog.id !== blogId));
        } else {
          setError(data.message || "Failed to delete the blog.");
        }
      } catch (err) {
        setError("An error occurred while deleting the blog.");
      }
    }
  };

  return (
    <>
      <Navbar />
      <div className="managing-blogs">
        <h2 className="manages">MANAGE BLOGS</h2>
        <div className="manage-blogs-container">
          <div className="actions">
            {/* Filter Input */}
            <input
              type="text"
              placeholder="Filter by Title"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {[...new Set(blogs.map((blog) => blog.category || "Unknown"))].map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="error-message">{error}</p>}
          {loading ? (
            <p>Loading blogs...</p>
          ) : (
            <table className="blogs-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Subtitle</th>
                  <th>Category</th> {/* Category Column */}
                  <th>Author</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBlogs.length > 0 ? (
                  filteredBlogs.map((blog) => (
                    <tr key={blog.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={blog.selected || false}
                          onChange={() =>
                            setBlogs((prevBlogs) =>
                              prevBlogs.map((b) =>
                                b.id === blog.id
                                  ? { ...b, selected: !b.selected }
                                  : b
                              )
                            )
                          }
                        />
                      </td>
                      <td>
                        <img
                          src={blog.image_url}
                          alt={blog.title}
                          style={{
                            width: "50px",
                            height: "50px",
                            objectFit: "cover",
                          }}
                        />
                      </td>
                      <td>{blog.title}</td>
                      <td>{blog.subtitle || "N/A"}</td>
                      <td>{blog.category || "Unknown"}</td> {/* Display category */}
                      <td>{blog.author || "Unknown"}</td>
                      <td>{blog.status}</td>
                      <td>{new Date(blog.date).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="delete-blog-btn"
                          onClick={() => handleDelete(blog.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8">No blogs available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
};

export default ManageBlogs;
