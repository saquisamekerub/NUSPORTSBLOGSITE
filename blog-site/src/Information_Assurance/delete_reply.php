<?php

// CORS Headers - Add these before any other code
header("Access-Control-Allow-Origin: http://localhost:5173"); // Specify the exact origin
header("Access-Control-Allow-Methods: POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Handle preflight OPTIONS request (needed for CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database connection
$host = 'localhost:3306';
$dbname = 'user_system';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit();
}

// Read JSON input
$data = json_decode(file_get_contents('php://input'), true);

// Check if reply_id is set in the request
if (!isset($data['reply_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Missing reply_id']);
    exit();
}

$reply_id = $data['reply_id'];

// Check if reply exists
$checkReply = $pdo->prepare("SELECT reply_id FROM replies WHERE reply_id = :reply_id");
$checkReply->bindParam(':reply_id', $reply_id, PDO::PARAM_INT);
$checkReply->execute();

if ($checkReply->rowCount() === 0) {
    echo json_encode(['status' => 'error', 'message' => 'Reply not found']);
    exit();
}

// Delete reply
$sql = "DELETE FROM replies WHERE reply_id = :reply_id";
$stmt = $pdo->prepare($sql);
$stmt->bindParam(':reply_id', $reply_id, PDO::PARAM_INT);

if ($stmt->execute()) {
    echo json_encode(['status' => 'success', 'message' => 'Reply deleted successfully']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to delete reply']);
}
?>
