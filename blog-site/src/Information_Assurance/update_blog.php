<?php
// Allow cross-origin requests
header("Access-Control-Allow-Origin: http://localhost:5173"); // Replace with your React app's URL
header("Access-Control-Allow-Methods: PUT, OPTIONS"); // Allow PUT and OPTIONS methods
header("Access-Control-Allow-Headers: Content-Type, Authorization"); // Allow necessary headers
header("Access-Control-Allow-Credentials: true"); // Allow credentials if needed

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204); // No content for preflight
    exit();
}

// Database connection settings
$host = 'localhost';
$dbname = 'user_system';
$username = 'root';
$password = '';

try {
    // Connect to the database
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Handle PUT request
    if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        // Parse JSON input
        $input = json_decode(file_get_contents("php://input"), true);

        // Validate input data
        if (
            isset($input['id']) &&
            isset($input['title']) &&
            isset($input['subtitle']) &&
            isset($input['category']) &&
            isset($input['hashtags']) &&
            isset($input['author']) &&
            isset($input['date']) &&
            isset($input['content'])
        ) {
            $id = $input['id'];
            $title = $input['title'];
            $subtitle = $input['subtitle'];
            $category = $input['category'];
            $hashtags = $input['hashtags'];
            $author = $input['author'];
            $date = $input['date'];
            $content = $input['content'];
            $image_url = isset($input['image_url']) ? $input['image_url'] : null;

            // Update query
            $sql = "UPDATE blogs 
                    SET title = :title, 
                        subtitle = :subtitle, 
                        category = :category, 
                        hashtags = :hashtags, 
                        author = :author, 
                        date = :date, 
                        content = :content, 
                        image_url = :image_url 
                    WHERE id = :id";

            $stmt = $pdo->prepare($sql);
            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':title', $title);
            $stmt->bindParam(':subtitle', $subtitle);
            $stmt->bindParam(':category', $category);
            $stmt->bindParam(':hashtags', $hashtags);
            $stmt->bindParam(':author', $author);
            $stmt->bindParam(':date', $date);
            $stmt->bindParam(':content', $content);
            $stmt->bindParam(':image_url', $image_url);
            $stmt->execute();

            // Success response
            echo json_encode(['status' => 'success', 'message' => 'Blog updated successfully.']);
        } else {
            // Error response for missing fields
            echo json_encode(['status' => 'error', 'message' => 'Missing required fields.']);
        }
    } else {
        // Error response for unsupported methods
        http_response_code(405); // Method Not Allowed
        echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
    }
} catch (PDOException $e) {
    // Log error and return failure response
    error_log("Database Error: " . $e->getMessage());
    http_response_code(500); // Internal Server Error
    echo json_encode(['status' => 'error', 'message' => 'Failed to update blog.']);
}
?>
