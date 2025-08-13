<?php
// Set CORS headers to allow cross-origin requests
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Database connection settings
$host = 'localhost:3306';
$dbname = 'user_system';  // Make sure this is the correct database
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit();
}

// Determine the request method
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Fetch all players
    $sql = "SELECT * FROM players"; // Ensure this query selects from the correct table
    $stmt = $pdo->query($sql);

    if ($stmt) {
        $players = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($players as &$player) {
            // Adjust the image URL if necessary
            $player['image_url'] = !empty($player['image_url'])
                ? 'http://localhost/Information_Assurance/uploads/' . basename($player['image_url'])
                : 'http://localhost/Information_Assurance/uploads/default-image.png';
        }
        echo json_encode(['status' => 'success', 'players' => $players]);  // Return the players data
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to fetch players']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method']);
}
?>
