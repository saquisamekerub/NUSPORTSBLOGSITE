<?php
// Set CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

// Database connection settings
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

// Get raw POST data (body content)
$input = json_decode(file_get_contents('php://input'), true);

// Check if the comment ID is provided in the request
if (isset($input['comment_id'])) {
    $commentId = $input['comment_id'];

    // Delete the comment query
    $sql = "DELETE FROM comments WHERE comment_id = :comment_id";
    $stmt = $pdo->prepare($sql);
    $stmt->bindParam(':comment_id', $commentId, PDO::PARAM_INT);

    // Execute the query
    if ($stmt->execute()) {
        echo json_encode(['status' => 'success', 'message' => 'Comment deleted successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to delete comment']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'No comment ID provided']);
}
?>
