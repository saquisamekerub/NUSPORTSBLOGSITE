import React, { useState } from "react";

const Blogform = () => {
  // State to handle form data
  const [formData, setFormData] = useState({
    id: "", // Initialize with an empty value or the existing blog ID for editing
    title: "",
    subtitle: "",
    content: "",
    category: "",
    hashtags: "",
    author: "",
    date: "",
    image_url: "",
  });

  // State to handle the uploaded image
  const [image, setImage] = useState(null);

  // Handle file change (for image upload)
  const handleImageChange = (event) => {
    setImage(event.target.files[0]);
  };

  // Handle form field changes
  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle form submission and publish blog
  const handlePublish = () => {
    // Validate title and content
    if (!formData.title || !formData.content) {
      alert("Title and content are required!");
      return;
    }

    // Create FormData object to send both text data and file (image)
    const formDataToSend = new FormData();

    // Append all form fields to FormData
    formDataToSend.append("id", formData.id); // blog ID for editing
    formDataToSend.append("title", formData.title);
    formDataToSend.append("subtitle", formData.subtitle);
    formDataToSend.append("content", formData.content);
    formDataToSend.append("category", formData.category);
    formDataToSend.append("hashtags", formData.hashtags);
    formDataToSend.append("author", formData.author);
    formDataToSend.append("date", formData.date);
    formDataToSend.append("image_url", formData.image_url); // Optional

    // If an image is selected, append it to the FormData
    if (image) {
      formDataToSend.append("image", image); // 'image' is the file input
    }

    // Determine method: PUT for update, POST for new blog
    const method = formData.id ? "PUT" : "POST";

    // Make the fetch request
    fetch("http://localhost/Information_Assurance/create_blog.php", {
      method: method, // Use PUT for editing, POST for creating
      body: formDataToSend, // Send the FormData object
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          alert(data.message); // Show success message
        } else {
          alert(`Error: ${data.message}`); // Show error message
        }
      })
      .catch((error) => {
        console.error("Error publishing blog:", error);
        alert("An error occurred while publishing the blog.");
      });
  };

  return (
    <form>
      <div>
        <label>Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleFieldChange}
        />
      </div>

      <div>
        <label>Subtitle</label>
        <input
          type="text"
          name="subtitle"
          value={formData.subtitle}
          onChange={handleFieldChange}
        />
      </div>

      <div>
        <label>Content</label>
        <textarea
          name="content"
          value={formData.content}
          onChange={handleFieldChange}
        ></textarea>
      </div>

      <div>
        <label>Category</label>
        <input
          type="text"
          name="category"
          value={formData.category}
          onChange={handleFieldChange}
        />
      </div>

      <div>
        <label>Hashtags</label>
        <input
          type="text"
          name="hashtags"
          value={formData.hashtags}
          onChange={handleFieldChange}
        />
      </div>

      <div>
        <label>Author</label>
        <input
          type="text"
          name="author"
          value={formData.author}
          onChange={handleFieldChange}
        />
      </div>

      <div>
        <label>Date</label>
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleFieldChange}
        />
      </div>

      <div>
        <label>Image</label>
        <input type="file" onChange={handleImageChange} />
      </div>

      <button type="button" onClick={handlePublish}>
        Publish
      </button>
    </form>
  );
};

export default Blogform;
