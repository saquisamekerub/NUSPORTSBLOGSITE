<?php
// Set CORS headers to allow cross-origin requests
header("Access-Control-Allow-Origin: *"); // Allow any origin, or specify a particular one like 'http://localhost:3000' for React
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight request (OPTIONS request)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0); // No further processing needed for OPTIONS request
}

// Database connection settings
$host = 'localhost:3306'; // Specify your database host and port
$dbname = 'user_system'; // Name of the database you're using
$username = 'root'; // Your database username
$password = ''; // Your database password

// Enable error reporting for debugging (can be removed in production)
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Establishing database connection using PDO
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION); // Enable exception handling for errors
} catch (PDOException $e) {
    // Return a JSON response in case of a connection error
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit; // Terminate the script if database connection fails
}

// Handle POST request
try {
    // Get the JSON input data
    $data = json_decode(file_get_contents("php://input"), true);

    // Check if all required data is provided in the request
    if (isset($data['rank'], $data['team'], $data['points'])) {
        // Assign input data to variables
        $rank = $data['rank'];
        $team = $data['team'];
        $points = $data['points'];

        // Prepare the SQL query to insert new team into the database
        $query = "INSERT INTO league_standings (rank, team, points) VALUES (:rank, :team, :points)";

        // Prepare and execute the query
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':rank', $rank);
        $stmt->bindParam(':team', $team);
        $stmt->bindParam(':points', $points);

        if ($stmt->execute()) {
            // Return a success message as JSON
            echo json_encode(['message' => 'Team added successfully']);
        } else {
            // Return an error message if insertion fails
            echo json_encode(['error' => 'Failed to add team']);
        }
    } else {
        // Return an error message if the required fields are missing
        echo json_encode(['error' => 'Invalid input data']);
    }
} catch (Exception $e) {
    // Handle any unexpected errors and send the error message as JSON
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
}
?>
