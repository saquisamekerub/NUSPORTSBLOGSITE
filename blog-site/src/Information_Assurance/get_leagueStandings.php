<?php

// Set CORS headers to allow cross-origin requests
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Database connection
$host = 'localhost'; // Your database host
$dbname = 'user_system'; // Your database name
$username = 'root'; // Your database username
$password = ''; // Your database password

try {
    // Create a PDO connection
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    // Set the PDO error mode to exception
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // SQL query to fetch league standings
    $sql = "SELECT rank, team, points FROM league_standings";
    $stmt = $pdo->query($sql);

    // Fetch all rows and store them in an array
    $standings = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $standings[] = $row;
    }

    // Return the standings data as a JSON response
    echo json_encode($standings);
} catch (PDOException $e) {
    // Handle any errors and return a message
    echo json_encode(["error" => "Failed to fetch standings: " . $e->getMessage()]);
}
?>
