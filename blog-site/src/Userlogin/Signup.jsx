import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './signup.css';
import { Link } from 'react-router-dom';
import { AiFillEye, AiFillEyeInvisible } from 'react-icons/ai';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const Signup = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isGoogleSignup, setIsGoogleSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const googleName = localStorage.getItem("google_name");
    const googleEmail = localStorage.getItem("google_email");

    if (googleEmail) {
      setUsername(googleName || '');
      setEmail(googleEmail);
      setIsGoogleSignup(true);
    }
  }, []);

  const handleGoogleLoginSuccess = async (response) => {
    const token = response.credential;
    const decoded = jwtDecode(token);
    const googleName = decoded.name;
    const googleEmail = decoded.email;

    try {
      const res = await axios.post("http://localhost/Information_Assurance/google_login.php", { token }, {
        headers: { "Content-Type": "application/json" }
      });

      if (res.data.status === "Success") {
        localStorage.setItem("user_id", res.data.user_id);
        localStorage.setItem("google_name", googleName);
        localStorage.setItem("google_email", googleEmail);

        setUsername(googleName);
        setEmail(googleEmail);
        setIsGoogleSignup(true);

        alert("Google Sign-in successful!");
        navigate('/Home');
      } else {
        alert(res.data.message || "Google login failed.");
      }
    } catch (error) {
      console.error("Google login error:", error);
      alert("An error occurred while logging in with Google.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    if (!username || !email || (!isGoogleSignup && !password) || (!isGoogleSignup && password !== confirmPassword)) {
      alert('Please fill in all required fields correctly.');
      setLoading(false);
      return;
    }

    // Updated password validation: At least 7 characters (letters, numbers, special characters)
    const passwordRegex = /^.{7,}$/;
    if (!isGoogleSignup && !passwordRegex.test(password)) {
      alert('Password must be at least 7 characters long.');
      setLoading(false);
      return;
    }

    const inputs = {
      username,
      email,
      password: isGoogleSignup ? null : password,
      role: "user",
      status: "Pending"
    };

    try {
      const response = await axios.post('http://localhost/Information_Assurance/signup.php', inputs, {
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.data.status === 'Success') {
        if (!isGoogleSignup) {
          localStorage.removeItem("google_name");
          localStorage.removeItem("google_email");
        }
        localStorage.setItem('user_id', response.data.user_id);
        alert('Signup successful!');
        navigate('/');
      } else {
        alert(response.data.message || 'Signup failed. Please try again.');
      }
    } catch (error) {
      alert('An error occurred. Please check your network connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container1">
      <div className="Signup">
        <header className="header">
          <h1>NU SPORTS</h1>
        </header>
      </div>
      <div className="login-box">
        <h2>Signup</h2>
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {!isGoogleSignup && (
            <>
              <div className="password-container">
                <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <span className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <AiFillEyeInvisible /> : <AiFillEye />}
                </span>
              </div>
              <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            </>
          )}
          <button type="submit" className="button" disabled={loading}>{loading ? 'Signing Up...' : 'Sign Up'}</button>
        </form>
        <div className="bottom-texts">
          <Link to="/" className="backbtn3">Back</Link>
          <br />
          <Link to="/Login" className="signup">Already have an account? Login Here</Link>
        </div>
        {!isGoogleSignup && <GoogleLogin onSuccess={handleGoogleLoginSuccess} onError={() => alert("Google login failed.")} />}
      </div>
    </div>
  );
};

export default Signup;
