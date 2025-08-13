import React, { useState, useEffect } from "react";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import './EditBlog.css';

const EditBlog = () => {
  const [blogs, setBlogs] = useState([]); // Store all fetched blogs
  const [selectedBlog, setSelectedBlog] = useState(null); // Store the blog currently being edited
  const [image, setImage] = useState(null); // Store the uploaded image
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [author, setAuthor] = useState("");
  const [date, setDate] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [categories, setCategories] = useState([]); // Store available categories

  // Fetch all blog data when the component mounts
  const fetchBlogData = async () => {
    try {
      const response = await fetch("http://localhost/Information_Assurance/get_blogs.php");
      const data = await response.json();
      if (Array.isArray(data)) {
        setBlogs(data); // Set the fetched blogs in state
      } else {
        alert("Failed to fetch blog data");
      }
    } catch (error) {
      alert("Error fetching blog data: " + error.message);
    }
  };

  // Fetch categories from the backend
  const fetchCategories = async () => {
    try {
      const response = await fetch("http://localhost/Information_Assurance/get_categories.php");
      const data = await response.json();
      if (data.status === "success") {
        setCategories(data.categories); // Set the fetched categories
      } else {
        console.error("Failed to fetch categories:", data.message);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    fetchBlogData(); // Initial fetch when the component mounts
    fetchCategories(); // Fetch categories when the component mounts
  }, []);

  // Select a blog to edit
  const handleEditClick = (blog) => {
    setSelectedBlog(blog);
    setTitle(blog.title);
    setSubtitle(blog.subtitle);
    setCategory(blog.category);
    setHashtags(blog.hashtags);
    setAuthor(blog.author);
    setDate(blog.date);
    setContent(blog.content);
    setImageUrl(blog.image_url);
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImageUrl(URL.createObjectURL(file)); // Preview the image immediately
    }
  };

  // Handle publishing the blog
  const handlePublish = async () => {
    if (selectedBlog) {
      const formData = new FormData();

      // Ensure the ID is being passed properly
      formData.append("id", selectedBlog.id); // This should be the ID of the selected blog

      // Append the other form data
      formData.append("title", title);
      formData.append("subtitle", subtitle);
      formData.append("category", category);
      formData.append("hashtags", hashtags);
      formData.append("author", author);
      formData.append("date", date);
      formData.append("content", content);

      if (image) formData.append("image", image);

      try {
        const response = await fetch("http://localhost/Information_Assurance/update_blog.php", {
          method: "POST",  // Changed from PUT to POST
          body: formData,
        });

        const data = await response.json();

        // Check if the response indicates success
        if (data.status === "success") {
          alert("Blog updated successfully!");
          // Re-fetch the blogs after the update
          fetchBlogData(); // Add this line to re-fetch the blog data
        } else {
          alert("Failed to update blog: " + data.message);
        }
      } catch (error) {
        alert("Error updating blog: " + error.message);
      }
    } else {
      alert("No blog selected to update!");
    }
  };

  // Handle saving blog as a draft
  const handleSaveDraft = () => {
    alert("Blog Saved as Draft!");
  };

  // Handle discarding the blog
  const handleDiscard = () => {
    alert("Blog Discarded!");
  };

  return (
    <>
      <Navbar />
      <div className="create-blog-container">
        <h1>EDIT BLOG</h1>
        {blogs.length > 0 ? (
          <div>
            <h2>Select a blog to edit:</h2>
            {blogs.map((blog) => (
              <div key={blog.id} className="blog-item">
                <h3>{blog.title}</h3>
                <button onClick={() => handleEditClick(blog)}>Edit</button>
              </div>
            ))}
          </div>
        ) : (
          <p>No blogs found</p>
        )}

        {/* Show form for editing a blog */}
        {selectedBlog && (
          <div className="edit-form">
            <h3>Edit Blog</h3>
            <label>Title:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <label>Subtitle:</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
            <label>Category:</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select Category</option>
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))
              ) : (
                <option value="">No categories available</option>
              )}
            </select>
            <label>Hashtags:</label>
            <input
              type="text"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
            />
            <label>Author:</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
            <label>Date:</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <label>Content:</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
            ></textarea>

            <label>Image:</label>
            <input type="file" onChange={handleImageUpload} />
            {imageUrl && <img src={imageUrl} alt="Preview" width="200" />}
            
            <button className="publish-btn" onClick={handlePublish}>Publish</button>
            <button className="cancel-btn" onClick={handleDiscard}>Discard</button>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default EditBlog;
