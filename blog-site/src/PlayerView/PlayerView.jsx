import { useState, useEffect } from "react";
import "./PlayerView.css";
import Navbar from "../NavbarAdmin/NavbarAdmin";
import Footer from "../Footer/Footer";

export default function AdminPlayerProfiles({ players, setPlayers }) {
  const [newPlayer, setNewPlayer] = useState({
    name: "",
    year: "",
    team: "",
    sport: "",
    height: "",
    weight: "",
    age: "",
    imageUrl: "", // Will store uploaded image URL
  });

  const [image, setImage] = useState(null);
  const [error, setError] = useState(null);

  // Handle text input changes
  const handleChange = (e) => {
    setNewPlayer({ ...newPlayer, [e.target.name]: e.target.value });
  };

  // Handle image file upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) {
      alert("Please select an image file.");
      return;
    }
    setImage(URL.createObjectURL(file)); // Preview the image
  };

  // Handle form submission to add new player
  const handleSubmit = (e) => {
    e.preventDefault();

    // Ensure all required fields are filled
    if (!newPlayer.name || !newPlayer.year) {
      alert("Name and Year are required!");
      return;
    }

    const formData = new FormData();
    for (let key in newPlayer) {
      formData.append(key, newPlayer[key]);
    }

    const imageFile = document.getElementById("upload-image").files[0];
    if (imageFile) {
      formData.append("image", imageFile); // Append the image file to form data
    }

    // Sending data to PHP backend
    fetch("http://localhost/Information_Assurance/add_player.php", {
      method: "POST",
      body: formData,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Server error");
        }
        return response.json();
      })
      .then((data) => {
        if (data.status === "success") {
          alert(data.message);
          setPlayers([...players, data.newPlayer]); // Add the new player to the state
        } else {
          alert(`Error: ${data.message}`);
        }
      })
      .catch((error) => {
        console.error("Error adding player:", error);
        alert("An error occurred while adding the player.");
      });

    // Reset form after adding player
    setNewPlayer({
      name: "",
      year: "",
      team: "",
      sport: "",
      height: "",
      weight: "",
      age: "",
      imageUrl: "",
    });
    setImage(null); // Reset image preview
  };

  return (
    <>
      <Navbar />
      <div className="player-container">
        <h2 className="player-title">Admin - Manage Players</h2>

        <form className="player-controls" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={newPlayer.name}
            onChange={handleChange}
            className="player-input-field"
            required
          />
          <input
            type="number"
            name="year"
            placeholder="Year"
            value={newPlayer.year}
            onChange={handleChange}
            className="player-input-field"
            required
          />
          <input
            type="text"
            name="team"
            placeholder="Team"
            value={newPlayer.team}
            onChange={handleChange}
            className="player-input-field"
          />
          <input
            type="text"
            name="sport"
            placeholder="Sport"
            value={newPlayer.sport}
            onChange={handleChange}
            className="player-input-field"
          />
          <input
            type="text"
            name="height"
            placeholder="Height"
            value={newPlayer.height}
            onChange={handleChange}
            className="player-input-field"
          />
          <input
            type="text"
            name="weight"
            placeholder="Weight"
            value={newPlayer.weight}
            onChange={handleChange}
            className="player-input-field"
          />
          <input
            type="number"
            name="age"
            placeholder="Age"
            value={newPlayer.age}
            onChange={handleChange}
            className="player-input-field"
          />

          {/* Image Upload Field */}
          <input
            type="file"
            id="upload-image"
            name="image"
            accept="image/*"
            onChange={handleImageUpload}
            className="player-input-field"
          />

          {/* Display Uploaded Image Preview */}
          {image && (
            <div>
              <p>Image preview:</p>
              <img src={image} alt="Uploaded Preview" className="preview-image" />
            </div>
          )}

          <button type="submit" className="player-button">
            Add Player
          </button>
        </form>

       
      </div>
      <Footer/>
    </>
  );
}
