
<?php
// Set CORS headers to allow cross-origin requests
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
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

// Determine the request method
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
// Check if the 'id' parameter exists in the query string
if (isset($_GET['id'])) {
// Fetch a specific blog post by ID
$id = $_GET['id'];
$sql = "SELECT * FROM blogs WHERE id = :id AND status = 'published'";
$stmt = $pdo->prepare($sql);
$stmt->execute([':id' => $id]);
$blog = $stmt->fetch(PDO::FETCH_ASSOC);

if ($blog) {
// Update the image URL if present
$blog['image_url'] = !empty($blog['image_url'])
? 'http://localhost/Information_Assurance/uploads/' . basename($blog['image_url'])
: 'http://localhost/Information_Assurance/uploads/default-image.png';

echo json_encode($blog); // Return the specific blog post
} else {
echo json_encode(['status' => 'error', 'message' => 'Blog not found']);
}
} else {
// Fetch all published blog posts if no 'id' is provided
$sql = "SELECT * FROM blogs WHERE status = 'published' ORDER BY date DESC";
$stmt = $pdo->query($sql);

if ($stmt) {
$blogs = $stmt->fetchAll(PDO::FETCH_ASSOC);
foreach ($blogs as &$blog) {
$blog['image_url'] = !empty($blog['image_url'])
? 'http://localhost/Information_Assurance/uploads/' . basename($blog['image_url'])
: 'http://localhost/Information_Assurance/uploads/default-image.png';
}
echo json_encode($blogs); // Return all blogs
} else {
echo json_encode(['status' => 'error', 'message' => 'Failed to fetch blogs']);
}
}
} elseif ($method === 'PUT') {
// Handle editing a blog post
$input = json_decode(file_get_contents('php://input'), true);

if (isset($input['id'], $input['title'], $input['content'])) {
$id = $input['id'];
$title = $input['title'];
$content = $input['content'];
$image_url = $input['image_url'] ?? null;

$sql = "UPDATE blogs SET title = :title, content = :content, image_url = :image_url WHERE id = :id";
$stmt = $pdo->prepare($sql);
$result = $stmt->execute([
':id' => $id,
':title' => $title,
':content' => $content,
':image_url' => $image_url,
]);

echo json_encode($result
? ['status' => 'success', 'message' => 'Blog updated successfully']
: ['status' => 'error', 'message' => 'Failed to update blog']);
} else {
echo json_encode(['status' => 'error', 'message' => 'Invalid input data']);
}
} elseif ($method === 'DELETE') {
// Handle deleting a blog post
$input = json_decode(file_get_contents('php://input'), true);

if (isset($input['id'])) {
$id = $input['id'];
$sql = "DELETE FROM blogs WHERE id = :id";
$stmt = $pdo->prepare($sql);
$result = $stmt->execute([':id' => $id]);

echo json_encode($result
? ['status' => 'success', 'message' => 'Blog deleted successfully']
: ['status' => 'error', 'message' => 'Failed to delete blog']);
} else {
echo json_encode(['status' => 'error', 'message' => 'Invalid input data']);
}
} else {
echo json_encode(['status' => 'error', 'message' => 'Invalid request method']);
}
?>
