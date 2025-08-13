import { useState, useEffect } from "react";
import "./PlayerProfile.css";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer"

export default function PlayerProfiles() {
  const [players, setPlayers] = useState([]);
  const [nameFilter, setNameFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    // Fetch the player data from get_players.php
    const fetchPlayers = async () => {
      try {
        const response = await fetch("http://localhost/Information_Assurance/get_players.php");

        // Check if the response is OK (status 200)
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();

        // Log data to inspect its structure and contents
        console.log(data);

        if (data.status === "success" && Array.isArray(data.players)) {
          setPlayers(data.players); // Populate players state with fetched data
        } else {
          console.error("Failed to fetch players:", data.message || "Unknown error");
        }
      } catch (error) {
        console.error("Error fetching players:", error.message);
      }
    };

    fetchPlayers(); // Call the fetchPlayers function when the component mounts
  }, []); // Empty dependency array ensures the effect runs only once when the component mounts

  const filteredPlayers = players
    .filter((player) =>
      nameFilter ? player.name.toLowerCase().includes(nameFilter.toLowerCase()) : true
    )
    .sort((a, b) => (sortBy === "newest" ? b.year - a.year : a.year - b.year));

  return (
    <>
      <Navbar />
      <div className="player-container">
        <h2 className="player-title">Player Profiles</h2>

        <div className="player-controls">
          <input
            type="text"
            placeholder="Filter by Name..."
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
          />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>

        <div className="player-list-container">
        <div className="player-grid-container">
          {filteredPlayers.map((player) => (
            <div key={player.player_id} className="player-card" onClick={() => setSelectedPlayer(player)}>
              <img
                src={player.image_url || "/default-image.jpg"}
                alt={player.name}
                className="player-person-img"
              />
              <p className="player-person-name">{player.name}</p>
              <span className="player-person-year">{player.year}</span>
            </div>
          ))}
        </div>
        </div>

        {selectedPlayer && (
          <div className="player-modal-overlay" onClick={() => setSelectedPlayer(null)}>
            <div className="player-modal-content">
              <span className="player-close-btn" onClick={() => setSelectedPlayer(null)}>&times;</span>
              <img
                src={selectedPlayer.image_url || "/default-image.jpg"}
                alt={selectedPlayer.name}
                className="player-modal-img"
              />
              <h3>{selectedPlayer.name}</h3>
              <p><strong>Team:</strong> {selectedPlayer.team}</p>
              <p><strong>Sport:</strong> {selectedPlayer.sport}</p>
              <p><strong>Height:</strong> {selectedPlayer.height}</p>
              <p><strong>Weight:</strong> {selectedPlayer.weight}</p>
              <p><strong>Age:</strong> {selectedPlayer.age}</p>
              <p><strong>Year:</strong> {selectedPlayer.year}</p>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
