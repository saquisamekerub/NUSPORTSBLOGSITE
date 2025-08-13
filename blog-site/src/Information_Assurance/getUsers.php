<?php
// Allow cross-origin requests
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

$host = 'localhost';
$dbname = 'user_system';
$username = 'root';  // Replace with your actual username
$password = '';  // Replace with your actual password

try {
    // Connect to the database
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Query to fetch user accounts from the correct 'user' table
    $stmt = $pdo->prepare("SELECT id, username, email, role FROM user");  // Changed table to 'user'
    $stmt->execute();

    // Fetch all results as associative arrays
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Return the data as a JSON response
    echo json_encode(['status' => 'success', 'users' => $users]);

} catch (PDOException $e) {
    // Return a JSON error message
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>
