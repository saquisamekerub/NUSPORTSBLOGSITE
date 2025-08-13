
import React, { useState, useEffect } from "react";
import "./ManageAccount.css";
import Navbar from "../NavbarAdmin/NavbarAdmin";
import { FaUser } from "react-icons/fa";
import Footer from "../Footer/Footer";

const ManageBlog = () => {
const [blogs, setBlogs] = useState([]);
const [error, setError] = useState(null);

// Fetch blogs on component mount
useEffect(() => {
const fetchBlogs = async () => {
try {
const response = await fetch("http://localhost/Information_Assurance/get_blogs.php");
const data = await response.json();
setBlogs(data);
} catch (error) {
setError("Error fetching blog data. Please try again.");
}
};

fetchBlogs();
}, []);

// Handle Pending Status
const handlePendingStatus = async (blogId) => {
try {
const response = await fetch("http://localhost/Information_Assurance/update_user_status.php", {
method: "POST",
headers: {
"Content-Type": "application/x-www-form-urlencoded",
},
body: `blog_id=${blogId}&status=Pending`, // Set status to "Pending"
});

const result = await response.json();
if (result.status === "success") {
setBlogs((prevBlogs) =>
prevBlogs.map((blog) =>
blog.id === blogId ? { ...blog, status: "Pending" } : blog
)
);
alert("Post marked as Pending.");
} else {
alert(result.message || "Failed to update the post status.");
}
} catch (error) {
alert("Error: " + error.message);
}
};

// Handle Approve Status
const handleApproveStatus = async (blogId) => {
try {
const response = await fetch("http://localhost/Information_Assurance/update_user_status.php", {
method: "POST",
headers: {
"Content-Type": "application/x-www-form-urlencoded",
},
body: `blog_id=${blogId}&status=Published`, // Set status to "Published"
});

const result = await response.json();
if (result.status === "success") {
setBlogs((prevBlogs) =>
prevBlogs.map((blog) =>
blog.id === blogId ? { ...blog, status: "Published" } : blog
)
);
alert("Post approved and published.");
} else {
alert(result.message || "Failed to approve the post.");
}
} catch (error) {
alert("Error: " + error.message);
}
};

return (
<>
<Navbar />
<div className="manage-acoount-container">
{/* Profile Sidebar */}
<div className="my-profile-sidebar">
<div className="profile-image">
<FaUser className="profile-avatar" />
</div>
<h2>Kerub M. Saquisame</h2>
<p className="about">
Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam at suscipit nunc. Praesent fringilla efficitur mi, non egestas ligula.
</p>
</div>

{/* Blog Management Section */}
<div className="blog-section">
<h2 className="myblog">My Blogs</h2>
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
<th>Status</th>
<th>Action</th>
</tr>
</thead>
<tbody>
{blogs.map((blog) => (
<tr key={blog.id}>
<td>{blog.title}</td>
<td>{blog.subtitle}</td>
<td>{blog.category || "Unknown"}</td>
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
<td>{blog.status}</td>
<td>
<button
className="pending-blog-btn"
onClick={() => handlePendingStatus(blog.id)}
>
Pending
</button>
<button
className="approve-blog-btn"
onClick={() => handleApproveStatus(blog.id)}
>
Approve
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
<Footer />
</>
);
};

export default ManageBlog;

