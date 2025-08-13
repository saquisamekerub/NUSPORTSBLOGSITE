<?php

// Set CORS headers to allow cross-origin requests
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, PUT, OPTIONS");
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

// Handle JSON input for regular fields
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid JSON input.']);
    exit();
}

// Ensure all required fields are provided
if (empty($input['id']) || empty($input['title']) || empty($input['content']) || empty($input['category'])) {
    echo json_encode(['status' => 'error', 'message' => 'Required fields are missing.']);
    exit();
}

$blog_id = (int)$input['id'];
$title = htmlspecialchars(trim($input['title']));
$subtitle = htmlspecialchars(trim($input['subtitle'] ?? ''));
$content = htmlspecialchars(trim($input['content']));
$category = htmlspecialchars(trim($input['category']));
$hashtags = htmlspecialchars(trim($input['hashtags'] ?? ''));
$author = htmlspecialchars(trim($input['author'] ?? ''));
$date = htmlspecialchars(trim($input['date'] ?? ''));
$status = 'published'; // Status remains as published for editing

// Handle image upload (if present in $_FILES)
$image_url = $input['image_url'] ?? ''; // Default to existing image URL
if (!empty($_FILES['image']['name'])) {
    $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif'];
    $uploadDir = "uploads/"; // Directory for uploaded images
    $baseUrl = "http://localhost/Information_Assurance/uploads/"; // URL base to access images

    $imageExtension = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));

    // Validate image format
    if (!in_array($imageExtension, $allowedExtensions)) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid image format.']);
        exit();
    }

    // Validate file size (limit to 2MB)
    if ($_FILES['image']['size'] > 2 * 1024 * 1024) {
        echo json_encode(['status' => 'error', 'message' => 'Image size exceeds 2MB limit.']);
        exit();
    }

    // Ensure the directory exists and is writable
    if (!file_exists($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    // Generate a unique file name and move the uploaded file
    $uniqueFileName = uniqid('img_', true) . '.' . $imageExtension;
    $targetFile = $uploadDir . $uniqueFileName;

    if (!move_uploaded_file($_FILES['image']['tmp_name'], $targetFile)) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to upload image.']);
        exit();
    }

    // Construct the image URL
    $image_url = $baseUrl . $uniqueFileName;
}

// Update blog post in the database
$sql = "UPDATE blogs 
        SET title = :title, subtitle = :subtitle, content = :content, image_url = :image_url, category = :category, hashtags = :hashtags, author = :author, date = :date, status = :status 
        WHERE id = :id";
$stmt = $pdo->prepare($sql);

try {
    $stmt->execute([
        ':title' => $title,
        ':subtitle' => $subtitle,
        ':content' => $content,
        ':image_url' => $image_url,
        ':category' => $category,
        ':hashtags' => $hashtags,
        ':author' => $author,
        ':date' => $date,
        ':status' => $status,
        ':id' => $blog_id
    ]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Blog updated successfully!',
        'image_url' => $image_url
    ]);
} catch (PDOException $e) {
    error_log("Database error: " . $e->getMessage());
    echo json_encode(['status' => 'error', 'message' => 'Failed to update blog.']);
}
?>
