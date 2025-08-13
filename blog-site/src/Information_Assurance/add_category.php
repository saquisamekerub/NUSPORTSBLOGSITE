<?php

// Set CORS headers to allow cross-origin requests
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; object-src 'none'; style-src 'self' 'unsafe-inline';");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Database connection settings
$host = 'localhost:3306';
$dbname = 'user_system';
$username = 'root';
$password = '';

// Try to connect to the database
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    error_log("Database connection failed: " . $e->getMessage());
    echo json_encode(['status' => 'error', 'message' => 'Internal server error.']);
    exit();
}

// Capture the raw POST data
$raw_data = file_get_contents('php://input');
error_log("Raw data received: $raw_data");

// Decode the JSON input
$data = json_decode($raw_data, true);

// Check if JSON is valid
if (json_last_error() !== JSON_ERROR_NONE) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid JSON data.']);
    exit();
}

// Validate input
if (empty($data['name'])) {
    echo json_encode(['status' => 'error', 'message' => 'Category name is required.']);
    exit();
}

$name = htmlspecialchars(trim($data['name']));

// Insert category into the database
try {
    $sql = "INSERT INTO categories (name) VALUES (:name)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':name' => $name]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Category added successfully.',
        'category_id' => $pdo->lastInsertId(),
    ]);
} catch (PDOException $e) {
    error_log("Database error: " . $e->getMessage());
    echo json_encode(['status' => 'error', 'message' => 'Failed to add category.']);
}
?>
