import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import "./NUBlog.css";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";

const NUBlog = () => {
  const { id } = useParams();
  const [blogs, setBlogs] = useState([]);
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [replyText, setReplyText] = useState(""); // Reply text state
  const [error, setError] = useState(null);
  const [replyToCommentId, setReplyToCommentId] = useState(null); // State to track which comment is being replied to

  // Fetch blogs from the backend
  useEffect(() => {
    fetch("http://localhost/Information_Assurance/get_blogs.php")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch blogs");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Fetched Data:", data);
        if (Array.isArray(data)) {
          setBlogs(data);
        } else {
          throw new Error("Invalid data structure from API");
        }
      })
      .catch((error) => {
        console.error("Error fetching blogs:", error);
        setError(error.message);
      });
  }, []);

  // Fetch comments for the current blog
  useEffect(() => {
    fetch(`http://localhost/Information_Assurance/get_comments.php?blog_id=${id}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success" && Array.isArray(data.comments)) {
          const updatedComments = data.comments.map((comment) => ({
            ...comment,
            replies: Array.isArray(comment.replies) ? comment.replies : [], // Ensure replies is an array
          }));
          setComments(updatedComments);
        } else {
          console.error("Failed to fetch comments");
        }
      })
      .catch((error) => console.error("Error fetching comments:", error));
  }, [id]);

  // Find the specific blog based on the id
  useEffect(() => {
    const foundBlog = blogs.find((b) => b.id === parseInt(id));
    setBlog(foundBlog);
  }, [id, blogs]);

  if (error) {
    return (
      <>
        <Navbar />
        <div className="BlogContainer">
          <h1>{error}</h1>
        </div>
        <Footer />
      </>
    );
  }

  if (!blog) {
    return (
      <>
        <Navbar />
        <div className="BlogContainer">
          <h1>Blog Not Found</h1>
        </div>
        <Footer />
      </>
    );
  }

  // Handle adding a comment
  const handleAddComment = () => {
    if (commentText.trim() === "") return;

    const newComment = {
      blog_id: parseInt(id),
      author: "Anonymous", // Replace with actual user data if available
      content: commentText,
    };

    fetch("http://localhost/Information_Assurance/add_comment.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newComment),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          const addedComment = {
            comment_id: Date.now(), // Temporary ID until refresh
            author: "Anonymous", // Replace with actual user data
            content: commentText,
            created_at: new Date().toLocaleString(),
            replies: [], // Initialize replies array
          };
          setComments([addedComment, ...comments]);
          setCommentText("");
        } else {
          console.error("Error adding comment:", data.message);
        }
      })
      .catch((error) => {
        console.error("Error:", error);
      });
  };

  // Handle adding a reply
  const handleAddReply = (commentId) => {
    if (replyText.trim() === "") return;

    const newReply = {
      comment_id: commentId,
      author: "Anonymous", // Replace with actual user data if available
      content: replyText,
    };

    fetch("http://localhost/Information_Assurance/add_reply.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newReply),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          const addedReply = {
            reply_id: Date.now(), // Temporary ID until refresh
            author: "Anonymous", // Replace with actual user data
            content: replyText,
            created_at: new Date().toLocaleString(),
          };

          setComments((prevComments) => {
            return prevComments.map((comment) =>
              comment.comment_id === commentId
                ? { ...comment, replies: [...comment.replies, addedReply] }
                : comment
            );
          });

          setReplyText("");
          setReplyToCommentId(null); // Reset after reply
        } else {
          console.error("Error adding reply:", data.message);
        }
      })
      .catch((error) => {
        console.error("Error:", error);
      });
  };

  // Handle deleting a comment
  const handleDeleteComment = (commentId) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      fetch("http://localhost/Information_Assurance/delete_comment.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ comment_id: commentId }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.status === "success") {
            setComments((prevComments) =>
              prevComments.filter((comment) => comment.comment_id !== commentId)
            );
          } else {
            console.error("Error deleting comment:", data.message);
          }
        })
        .catch((error) => {
          console.error("Error:", error);
        });
    }
  };

  return (
    <>
      <Navbar />
      <div className="BlogContainer">
        <div className="BlogContent">
          {/* Image Section */}
          <div className="BlogImage">
            <img src={blog.image_url} alt={blog.title} />
          </div>

          {/* Title and Info Section */}
          <div className="BlogText">
            <h3>{blog.title}</h3>
            <p>{blog.subtitle}</p>
            <Row>
              <Col>
                <box-icon type="solid" name="calendar" color="#a8a8a8"></box-icon>{" "}
                <small>{blog.date}</small>
              </Col>
              <Col>
                <box-icon type="solid" name="user" color="#a8a8a8"></box-icon>{" "}
                <small>{blog.author}</small>
              </Col>
            </Row>
          </div>
        </div>

        {/* Paragraph Section */}
        <div className="BlogParagraph">{blog.content}</div>

        {/* Comment Section */}
        <div className="CommentSection">
          <h3>Comments</h3>
          {/* Comment List */}
          <div className="CommentList">
            {comments.length > 0 ? (
              comments.map((comment) => (
                <div key={comment.comment_id} className="Comment">
                  <p>
                    <strong>{comment.author}:</strong> {comment.content}
                  </p>
                  <small>{new Date(comment.created_at).toLocaleString()}</small>
                  <button onClick={() => setReplyToCommentId(comment.comment_id)}>
                    Reply
                  </button>
                  {/* Delete Button for Comment */}
                  <button onClick={() => handleDeleteComment(comment.comment_id)}>
                    Delete
                  </button>

                  {/* Reply Form */}
                  {replyToCommentId === comment.comment_id && (
                    <div className="ReplyForm">
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write a reply..."
                      ></textarea>
                      <button onClick={() => handleAddReply(comment.comment_id)}>Reply</button>
                    </div>
                  )}

                  {/* Display Replies */}
                  {comment.replies && comment.replies.length > 0 && (
                    <div className="Replies">
                      {comment.replies.map((reply) => (
                        <div key={reply.reply_id} className="Reply">
                          <p>
                            <strong>{reply.author}:</strong> {reply.content}
                          </p>
                          <small>{new Date(reply.created_at).toLocaleString()}</small>
                          {/* No Delete Reply Button */}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p>No comments yet. Be the first to comment!</p>
            )}
          </div>

          {/* Add Comment Form */}
          <div className="AddComment">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
            ></textarea>
            <button onClick={handleAddComment}>Add Comment</button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default NUBlog;
