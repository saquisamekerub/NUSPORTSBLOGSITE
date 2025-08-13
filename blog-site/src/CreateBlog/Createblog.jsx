
import React, { useState, useEffect } from "react";
import "./Create.css";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer"

const CreateBlog = () => {
  const [image, setImage] = useState(null);
  const [categories, setCategories] = useState([]); // State for categories
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    content: '',
    category: '',
    hashtags: '',
    author: '',
    date: ''
  });

  const [error, setError] = useState(null);

  // Fetch categories from the backend
  useEffect(() => {
    fetch("http://localhost/Information_Assurance/get_categories.php")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }
        return response.json();
      })
      .then((data) => {
        if (data.status === "success") {
          setCategories(data.categories);
        } else {
          setError("Failed to fetch categories");
        }
      })
      .catch((err) => setError(err.message));
  }, []);

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setImage(URL.createObjectURL(file));
      console.log("Image uploaded:", file);
    } else {
      console.error("Uploaded file is not an image.");
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handlePublish = () => {
    if (!formData.title || !formData.subtitle || !formData.content || !formData.category || !formData.author || !formData.date) {
      alert("All fields are required!");
      return;
    }

    const form = new FormData();
    for (let key in formData) {
      form.append(key, formData[key]);
    }

    const imageFile = document.getElementById("upload-image").files[0];
    if (imageFile) {
      form.append("image", imageFile);
    }

    fetch("http://localhost/Information_Assurance/create_blog.php", {
      method: "POST",
      body: form,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          alert(data.message);
        } else {
          alert(`Error: ${data.message}`);
        }
      })
      .catch((error) => {
        console.error("Error publishing blog:", error);
        alert("An error occurred while publishing the blog.");
      });
  };

  const handleSaveDraft = () => {
    alert("Blog Saved as Draft!");
  };

  const handleDiscard = () => {
    alert("Blog Discarded!");
  };

  return (
    <>
      <Navbar />
      <div className="create-blog-container">
        <h1>CREATE BLOG</h1>
        <form className="create-blog-form">
          <input
            type="text"
            name="title"
            placeholder="ADD TITLE"
            className="input-field"
            onChange={handleInputChange}
            value={formData.title || ""}
          />
          <input
            type="text"
            name="subtitle"
            placeholder="Add Subtitle"
            className="input-field"
            onChange={handleInputChange}
            value={formData.subtitle || ""}
          />
          <div className="row">
            {/* Dynamic Category Dropdown */}
            <select
              name="category"
              className="dropdown"
              onChange={handleInputChange}
              value={formData.category || ""}
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              name="hashtags"
              placeholder="Add Hashtags"
              className="input-field"
              onChange={handleInputChange}
              value={formData.hashtags || ""}
            />
            <input
              type="date"
              name="date"
              className="input-field"
              onChange={handleInputChange}
              value={formData.date || ""}
            />
            <input
              type="text"
              name="author"
              placeholder="Author's Name"
              className="input-field"
              onChange={handleInputChange}
              value={formData.author || ""}
            />
          </div>
          <div className="upload-section">
            <label htmlFor="upload-image" className="upload-label">
              Upload Image
            </label>
            <input
              type="file"
              id="upload-image"
              className="upload-input"
              onChange={handleImageUpload}
            />
            {image && (
              <div>
                <p>Image preview:</p>
                <img src={image} alt="Uploaded Preview" className="preview-image" />
              </div>
            )}
          </div>
          <textarea
            name="content"
            placeholder="Add Text"
            className="textarea"
            onChange={handleInputChange}
            value={formData.content || ""}
          ></textarea>
          <div className="button-row">
            <button type="button" className="create-publish-btn" onClick={handlePublish}>
              Publish
            </button>
            <button type="button" className="create-draft-btn" onClick={handleSaveDraft}>
              Save as Draft
            </button>
            <button type="button" className="create-discard-btn" onClick={handleDiscard}>
              Discard
            </button>
          </div>
        </form>
        {error && <div className="error-message">{error}</div>}
      </div>
      <Footer />
    </>
  );
};

export default CreateBlog;
