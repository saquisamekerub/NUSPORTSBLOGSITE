<?php
session_start();

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET");

include 'dbconnection.php'; // Database connection

// Check if the connection is established
if (!$conn) {
    echo json_encode(['status' => 'Error', 'message' => 'Database connection failed']);
    exit();
}

// Check if the request method is GET
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        // Prepare SQL query to fetch users who are logged in (status = 'Active')
        $stmt = $conn->prepare("SELECT id, username, email, role, status FROM user WHERE status = 'Active'");
        $stmt->execute();

        // Fetch all logged-in users
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if ($users) {
            // Return the list of logged-in users
            echo json_encode([
                'status' => 'Success',
                'message' => 'Logged-in users fetched successfully',
                'users' => $users
            ]);
        } else {
            echo json_encode(['status' => 'Error', 'message' => 'No logged-in users found']);
        }
    } catch (Exception $e) {
        // Log the actual error for debugging purposes (you can store it in a log file)
        error_log($e->getMessage());

        echo json_encode([
            'status' => 'Error',
            'message' => 'Database query failed',
            'error' => $e->getMessage()
        ]);
    }
} else {
    echo json_encode(['status' => 'Error', 'message' => 'Invalid request method']);
}
?>
