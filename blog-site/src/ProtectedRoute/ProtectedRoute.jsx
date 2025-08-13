import React from 'react';
import { Navigate } from 'react-router-dom'; // Use Navigate instead of Redirect

const ProtectedRoute = ({ element, ...rest }) => {
  const sessionId = localStorage.getItem('session_id'); // Check if session ID exists in localStorage
  const userId = localStorage.getItem('user_id'); // Ensure user ID is also present to verify the session

  return (
    // Return a route with a conditional element
    !sessionId || !userId ? (
      <Navigate to="/" /> // Redirect to login if session or user_id is not found
    ) : (
      element // Render the protected element if the session is valid
    )
  );
};

export default ProtectedRoute;
