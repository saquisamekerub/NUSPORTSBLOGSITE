<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

// Database connection settings
$host = 'localhost:3306';
$dbname = 'user_system';
$username = 'root';
$password = '';

try {
    // Establish PDO connection
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Database connection failed: ' . $e->getMessage()
    ]);
    exit();
}

// Get the status from the query string (default to 'published' if not set)
$status = isset($_GET['status']) ? $_GET['status'] : 'published';

try {
    // Fetch blog posts based on status, default to 'published' if no status is passed
    $stmt = $pdo->prepare("
        SELECT 
            id, 
            title, 
            subtitle, 
            content, 
            image_url, 
            category, 
            author, 
            date, 
            status
        FROM blogs
        WHERE status = :status
        ORDER BY date DESC
    ");
    $stmt->bindParam(':status', $status, PDO::PARAM_STR);
    $stmt->execute();

    $blogs = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Adjust image URLs and handle cases where the URL might be empty
    foreach ($blogs as &$blog) {
        // Check if image_url is not empty and process accordingly
        $blog['image_url'] = !empty($blog['image_url']) 
            ? 'http://localhost/Information_Assurance/uploads/' . basename($blog['image_url']) 
            : 'http://localhost/Information_Assurance/uploads/default-image.png';

        // If category is empty, set it to "Unknown"
        if (empty($blog['category'])) {
            $blog['category'] = "Unknown";
        }
    }

    // Send a successful response with the blogs data
    echo json_encode([
        'status' => 'success',
        'blogs' => $blogs
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch blogs: ' . $e->getMessage()
    ]);
}
?>
