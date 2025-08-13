
<?php
// Allow cross-origin requests
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

$host = 'localhost';
$dbname = 'user_system';
$username = 'root'; // Replace with your actual username
$password = ''; // Replace with your actual password

try {
// Connect to the database
$pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

// Check if the blog_id and status are set in the POST request
if (isset($_POST['blog_id']) && isset($_POST['status'])) {
$blog_id = $_POST['blog_id']; // Blog ID
$status = $_POST['status']; // New status (e.g., Pending, Published)

// Query to update the blog's status
$stmt = $pdo->prepare("UPDATE blogs SET status = :status WHERE id = :blog_id");
$stmt->bindParam(':status', $status);
$stmt->bindParam(':blog_id', $blog_id);
$stmt->execute();

// Return success response
echo json_encode(['status' => 'success']);
} else {
// Return error if blog_id or status is missing
echo json_encode(['status' => 'error', 'message' => 'Missing blog_id or status']);
}

} catch (PDOException $e) {
// Log the error for debugging
error_log("Database Error: " . $e->getMessage());

// Return error response
echo json_encode(['status' => 'error', 'message' => 'Failed to update blog status. Please try again later.']);
}
?>
