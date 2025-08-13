<?php
// Set CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: DELETE");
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

// Get blog ID from the query string
if (isset($_GET['id'])) {
    $blogId = $_GET['id'];

    // Delete blog post query
    $sql = "DELETE FROM blogs WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->bindParam(':id', $blogId, PDO::PARAM_INT);

    if ($stmt->execute()) {
        echo json_encode(['status' => 'success', 'message' => 'Blog deleted successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to delete the blog']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'No blog ID provided']);
}
?>
