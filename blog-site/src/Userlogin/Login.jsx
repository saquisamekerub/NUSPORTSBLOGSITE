import React, { useState } from 'react';
import "./Login.css";
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { GoogleLogin } from "@react-oauth/google";


function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault(); 
    setLoading(true); 

    try {
      const response = await axios.post
      ('http://localhost/Information_Assurance/login.php', 
        { email, password },
        { headers: { "Content-Type": "application/json" } }
      );

      console.log("Login Response:", response.data); // Debugging Log

      // Handle response based on user status
      if (response.data.status === 'Admin') {
        alert('Admin login successful!');
        navigate('/ManageAccount');
      } else if (response.data.status === 'Success') {
        const user_id = response.data.user_id;
        localStorage.setItem('user_id', user_id); // Store user ID in localStorage
        localStorage.setItem('session_id', response.data.session_id); // Store session ID
        alert('Login successful!');
        navigate('/Home');
      } else {
        alert(response.data.message || 'Login failed. Please try again.');
      }
    } catch (error) {
      console.error('Error during login:', error); 
      alert('An error occurred during login. Please try again.'); 
    } finally {
      setLoading(false);
    }
  };


  // 🔹 Google Login Success Handler
  const handleGoogleLoginSuccess = async (response) => {
    console.log("Google Login Response:", response);

    const token = response.credential; // Google token from response

    if (!token) {
      alert("No token received, something went wrong.");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost/Information_Assurance/google_login.php",
        { token }, // Send token to backend
        { headers: { "Content-Type": "application/json" } }
      );

      console.log("Google Login API Response:", res.data);

      if (res.data.status === "Success") {
        localStorage.setItem("user_id", res.data.user_id);
        localStorage.setItem("session_id", res.data.session_id); // Store session ID
        alert("Google login successful!");
        navigate("/Home");
      } else if (res.data.status === "NewUser") {
        alert("New user detected. Google login successful");
        navigate("/Home", { state: { email: res.data.email, name: res.data.name } });
      } else {
        alert(res.data.message || "Login failed. Please try again.");
      }
    } catch (error) {
      console.error("Google login error:", error);
      alert("An error occurred. Please try again.");
    }
  };

  // 🔹 Google Login Error Handler
  const handleGoogleLoginError = () => {
    alert("Google Login Failed. Please try again.");
  };




  return (
    <div className="container">
      <header className="header">
        <h1>NU SPORTS</h1>
      </header>

      <div className="login-box">
        <h2>NU SPORTS</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="email" // Use email type for better validation
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

         {/* Google Sign-In Button */}
         <div className="google-signin-button mt-3">
          <GoogleLogin onSuccess={handleGoogleLoginSuccess} onError={handleGoogleLoginError} />
        </div>
        <br />
        <Link to="/Signup" className="signup"> Signup Here </Link>
      </div>
    </div>
  );
}

export default Login;
