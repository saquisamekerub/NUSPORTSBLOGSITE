import React, { useState, useEffect } from "react";
import Navbar from "../NavbarAdmin/NavbarAdmin";
import Footer from "../Footer/Footer";
import "./UserLogs.css";

const UserLogs = () => {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");

  // Fetch user login history from the backend
  useEffect(() => {
    const fetchLoginHistory = async () => {
      try {
        const response = await fetch("http://localhost/Information_Assurance/fetch_login_history.php"); // Ensure this is the correct URL
        const data = await response.json();
        console.log("API Response:", data); // Debugging output

        if (data.status === "Success") {
          const userLogs = data.users.map((user) => ({
            id: user.id,
            user: user.username,
            email: user.email,
            role: user.role,
            avatar: `https://i.pravatar.cc/40?img=${user.user_id}`, // Generate random avatars
            action: "logged in",
            details: `Logged in at ${new Date(user.login_time).toLocaleString()}`,
            rawTime: new Date(user.login_time) // Store raw date for sorting
          }));
          setLogs(userLogs);
        } else {
          console.error("Failed to fetch login history:", data.message);
        }
      } catch (error) {
        console.error("Error fetching login history:", error);
      }
    };

    fetchLoginHistory();
  }, []);

  // Filter logs
  const filteredLogs = logs.filter((log) => filter === "all" || log.action === filter);

  // Sort logs (latest first or oldest first)
  const sortedLogs = [...filteredLogs].sort((a, b) => {
    return sortOrder === "latest" ? b.rawTime - a.rawTime : a.rawTime - b.rawTime;
  });

  return (
    <>
      <Navbar />
      <div className="logs-container">
        <h2>User Activity Logs</h2>

        <div className="controls">
          <div className="filter-section">
            <label>Filter by: </label>
            <select onChange={(e) => setFilter(e.target.value)} value={filter}>
              <option value="all">All</option>
              <option value="logged in">Logins</option>
            </select>
          </div>

          <div className="sort-section">
            <label>Sort by: </label>
            <select onChange={(e) => setSortOrder(e.target.value)} value={sortOrder}>
              <option value="latest">Latest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>
        </div>

        <div className="logs-list">
          {sortedLogs.length > 0 ? (
            sortedLogs.map((log) => (
              <div key={log.id} className="log-item">
                <img src={log.avatar} alt="User avatar" className="avatar" />
                <div className="log-content">
                  <p>
                    <span className="user-name">{log.user}</span> ({log.email}) -{" "}
                    <span className="role">{log.role}</span>{" "}
                    <span className="action">{log.action}</span>: {log.details}
                  </p>
                  <div className="log-time">{log.details}</div>
                </div>
              </div>
            ))
          ) : (
            <p className="no-logs">No logs found for this filter.</p>
          )}
        </div>
      </div>
      <Footer  />
    </>
  );
};

export default UserLogs;
