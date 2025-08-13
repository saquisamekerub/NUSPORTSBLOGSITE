import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Login from './Userlogin/Login.jsx';
import Signup from './Userlogin/Signup.jsx';
import Home from './Home/Home.jsx';
import 'boxicons';
import Createblog from './CreateBlog/CreateBlog.jsx';
import Profile from './Profile/Profile.jsx';
import ManageBlog from './Profile/ManageBlog.jsx';
import NUBlog from './Blogs/NUBlog.jsx';
import EditBlog from './Profile/EditBlog.jsx';
import Blogform from './Profile/blogform.jsx';
import ManageAccount from './ManageAccount/ManageAccount.jsx';
import ManageCategories from './ManageCategories/ManageCategories.jsx';
import PlayerProfile from './PlayerProfile/PlayerProfile.jsx';
import PlayerView from './PlayerView/PlayerView.jsx';
import ProtectedRoute from './ProtectedRoute/ProtectedRoute.jsx';
import UserLogs from './UserLogs/UserLogs.jsx';
import TeamStandings from './TeamStanding/TeamStandings.jsx';
import AdminTeamStanding from './AdminTeamStanding/AdminTeamStanding.jsx';

const CLIENT_ID = "810276779629-avqp1iil1m3nvk9167tp2kkhqjq8p2uv.apps.googleusercontent.com"; // Replace with your actual Google Client ID

const SESSION_TIMEOUT = 2 * 60 * 60 * 1000; // 2 hours

const App = () => {
  const [players, setPlayers] = useState([]);

  return (
    <GoogleOAuthProvider clientId={CLIENT_ID}>
      <Router>
        <SessionHandler />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/Signup" element={<Signup />} />

          {/* Protected Routes */}
          <Route path="/Home" element={<ProtectedRoute element={<Home />} />} />
          <Route path="/ManageAccount" element={<ProtectedRoute element={<ManageAccount />} />} />
          <Route path="/Createblog" element={<ProtectedRoute element={<Createblog />} />} />
          <Route path="/Profile" element={<ProtectedRoute element={<Profile />} />} />
          <Route path="/Profile/ManageBlog" element={<ProtectedRoute element={<ManageBlog />} />} />
          <Route path="/Profile/Blogform" element={<ProtectedRoute element={<Blogform />} />} />
          <Route path="/ManageCategories" element={<ProtectedRoute element={<ManageCategories />} />} />
          <Route path="/PlayerProfile" element={<ProtectedRoute element={<PlayerProfile players={players} />} />} />
          <Route path="/PlayerView" element={<ProtectedRoute element={<PlayerView players={players} setPlayers={setPlayers} />} />} />
          <Route path="/UserLogs" element={<ProtectedRoute element={<UserLogs/>} />} />
          <Route path="/TeamStandings" element={<ProtectedRoute element={<TeamStandings/>} />} />
          <Route path="/AdminTeamStanding" element={<ProtectedRoute element={<AdminTeamStanding/>} />} />

          {/* Dynamic Blog Routes */}
          <Route path="/blogs/:id" element={<NUBlog />} />
          <Route path="/edit-blog/:id" element={<EditBlog />} />
          <Route path="/Profile/EditBlog/:id" element={<EditBlog />} />
        </Routes>
      </Router>
    </GoogleOAuthProvider>
  );
};

// Session handling component
const SessionHandler = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const resetSession = () => {
      localStorage.setItem("sessionExpiry", new Date().getTime() + SESSION_TIMEOUT);
    };

    const checkSession = () => {
      const sessionExpiry = localStorage.getItem("sessionExpiry");
      if (sessionExpiry && new Date().getTime() > sessionExpiry) {
        localStorage.clear();
        navigate("/");
      }
    };

    // Reset session on user activity
    window.addEventListener("mousemove", resetSession);
    window.addEventListener("keydown", resetSession);
    const interval = setInterval(checkSession, 5000); // Check every 5s

    return () => {
      window.removeEventListener("mousemove", resetSession);
      window.removeEventListener("keydown", resetSession);
      clearInterval(interval);
    };
  }, [navigate]);

  return null; // This component does not render anything
};

export default App;
