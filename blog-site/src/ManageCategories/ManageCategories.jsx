import React, { useState, useEffect } from "react";
import "./ManageCategories.css";
import Navbar from "../NavbarAdmin/NavbarAdmin";
import Footer from "../Footer/Footer";

const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Fetch existing categories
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

  // Handle adding a new category
  const handleAddCategory = () => {
    if (!newCategory.trim()) {
      setError("Category name cannot be empty.");
      return;
    }

    fetch("http://localhost/Information_Assurance/add_category.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: newCategory }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          setCategories([...categories, { id: data.category_id, name: newCategory }]);
          setNewCategory("");
          setSuccessMessage("Category added successfully.");
          setError(null);
        } else {
          setError(data.message || "Failed to add category.");
        }
      })
      .catch((err) => setError(err.message));
  };

  return (
    <>
    <Navbar />
    <div className="managecategories-container">
      <h1>Manage Categories</h1>

      {/* Error and Success Messages */}
      {error && <div className="error-message">{error}</div>}
      {successMessage && <div className="success-message">{successMessage}</div>}

      {/* Add New Category */}
      <div className="add-category">
        <input
          type="text"
          placeholder="Enter new category name"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        />
        <button onClick={handleAddCategory}>Add Category</button>
      </div>

      {/* Display Existing Categories */}
      <div className="categories-list">
        <h3>Existing Categories</h3>
        <ul>
          {categories.map((category) => (
            <li key={category.id}>{category.name}</li>
          ))}
        </ul>
      </div>
    </div>
    <Footer />
    </>
  );
};

export default ManageCategories;
