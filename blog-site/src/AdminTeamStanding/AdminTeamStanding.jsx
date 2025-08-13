import React, { useState, useEffect } from "react";
import Footer from "../Footer/Footer";
import "./AdminTeamStanding.css";
import Navbar from "../NavbarAdmin/NavbarAdmin";

const AdminTeamStanding = () => {
    const [newTeam, setNewTeam] = useState({ rank: "", team: "", points: "" });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewTeam({ ...newTeam, [name]: value });
    };

    const handleAddTeam = () => {
        // Send POST request to add new team
        fetch("http://localhost/Information_Assurance/add_team.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(newTeam),
        })
            .then((response) => response.json())
            .then((data) => {
                // Reset form
                setNewTeam({ rank: "", team: "", points: "" });
                alert("Team added successfully");
            })
            .catch((error) => console.error("Error adding team:", error));
    };

    return (
        <>
            <Navbar />
            <div className="admin-container">
                <h2>🏆 Admin Panel - Add New Team</h2>

                <div className="admin-form">
                    <h3>Add New Team</h3>
                    <input
                        type="text"
                        name="rank"
                        placeholder="Rank"
                        value={newTeam.rank}
                        onChange={handleInputChange}
                    />
                    <input
                        type="text"
                        name="team"
                        placeholder="Team Name"
                        value={newTeam.team}
                        onChange={handleInputChange}
                    />
                    <input
                        type="number"
                        name="points"
                        placeholder="Points"
                        value={newTeam.points}
                        onChange={handleInputChange}
                    />
                    <button onClick={handleAddTeam}>Add Team</button>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default AdminTeamStanding;
