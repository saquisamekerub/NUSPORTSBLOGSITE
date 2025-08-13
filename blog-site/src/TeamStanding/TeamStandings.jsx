import React, { useEffect, useState } from "react";
import "./TeamStandings.css"; // Updated CSS file
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";

const TeamStandings = () => {
    const [leagueStandings, setLeagueStandings] = useState([]);

    useEffect(() => {
        // Fetch the standings data from the backend (replace with your actual API endpoint)
        fetch("http://localhost/Information_Assurance/get_leagueStandings.php")
            .then((response) => response.json())
            .then((data) => setLeagueStandings(data))
            .catch((error) => console.error("Error fetching data:", error));
    }, []);

    return (
        <>
            <Navbar />
            <div className="team-container">
                {/* League Standings Table */}
                <div className="team-card team-standings">
                    <h2>🏆 League Standings</h2>
                    <table className="team-table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>Team</th>
                                <th>Points</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leagueStandings.map((team) => (
                                <tr key={team.rank}>
                                    <td>{team.rank}</td>
                                    <td>{team.team}</td>
                                    <td>{team.points}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default TeamStandings;
