<?php
// Database connection settings
$host = 'localhost:3306';
$dbname = 'user_system';
$username = 'root';
$password = '';

// Set up PDO connection options
$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

try {
    // Create PDO instance and establish a connection to the database
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password, $options);
} catch (PDOException $e) {
    // Handle connection error
    die("Database connection failed: " . $e->getMessage());
}

// Get user_id from the request (GET method)
if (isset($_GET['user_id'])) {
    $user_id = $_GET['user_id'];

    // Prepare SQL query to fetch user profile details
    $query = "SELECT username, bio FROM users WHERE user_id = :user_id";
    
    // Prepare and execute query
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);

    try {
        $stmt->execute();
        
        // Check if a user was found
        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            echo json_encode($user); // Return the user data in JSON format
        } else {
            echo json_encode(["message" => "User not found"]);
        }
    } catch (PDOException $e) {
        echo json_encode(["message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["message" => "User ID is missing"]);
}
?>
