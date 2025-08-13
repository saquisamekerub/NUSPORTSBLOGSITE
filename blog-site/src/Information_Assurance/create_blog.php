<?php

// Set CORS headers to allow cross-origin requests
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

// Validate required fields
$requiredFields = ['title', 'subtitle', 'content', 'category', 'hashtags', 'author', 'date'];
foreach ($requiredFields as $field) {
if (empty($_POST[$field])) {
echo json_encode(['status' => 'error', 'message' => "Field '$field' is required."]);
exit();
}
}

// Get input data
$title = htmlspecialchars(trim($_POST['title']));
$subtitle = htmlspecialchars(trim($_POST['subtitle']));
$content = htmlspecialchars(trim($_POST['content']));
$category = htmlspecialchars(trim($_POST['category']));
$hashtags = htmlspecialchars(trim($_POST['hashtags']));
$author = htmlspecialchars(trim($_POST['author']));
$date = htmlspecialchars(trim($_POST['date']));
$status = 'published';

// Handle image upload
$image_url = ''; // Default value
if (!empty($_FILES['image']['name'])) {
$allowedExtensions = ['jpg', 'jpeg', 'png', 'gif'];
$uploadDir = "uploads/"; // Relative path to the "uploads" folder
$baseUrl = "http://localhost/Information_Assurance/uploads/"; // URL base to access the images

$imageExtension = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));

// Validate image type
if (!in_array($imageExtension, $allowedExtensions)) {
echo json_encode(['status' => 'error', 'message' => 'Invalid image format.']);
exit();
}

// Validate file size (limit to 2MB)
if ($_FILES['image']['size'] > 2 * 1024 * 1024) {
echo json_encode(['status' => 'error', 'message' => 'Image size exceeds 2MB limit.']);
exit();
}

// Ensure directory exists and is writable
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

// Construct the image URL for the frontend
$image_url = $baseUrl . $uniqueFileName;
}

// Insert the blog data into the database
$sql = "INSERT INTO blogs (title, subtitle, content, image_url, category, hashtags, author, date, status)
VALUES (:title, :subtitle, :content, :image_url, :category, :hashtags, :author, :date, :status)";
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
]);

echo json_encode([
'status' => 'success',
'message' => 'Blog published successfully!',
'image_url' => $image_url
]);
} catch (PDOException $e) {
error_log("Database error: " . $e->getMessage());
echo json_encode(['status' => 'error', 'message' => 'Failed to publish blog.']);
}
?>