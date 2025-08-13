<?php
session_start();

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET");

include 'dbconnection.php'; // Database connection

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        echo json_encode(['status' => 'Error', 'message' => 'Invalid request method']);
        exit;
    }

    // Fetch recent logins from login_history
    $stmt = $conn->prepare("
        SELECT u.id AS user_id, u.username, u.email, u.role, u.status, lh.login_time
        FROM user u
        JOIN (
            SELECT user_id, MAX(login_time) AS login_time
            FROM login_history
            GROUP BY user_id
        ) lh ON u.id = lh.user_id
        ORDER BY lh.login_time DESC
    ");
    $stmt->execute();

    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'Success',
        'message' => 'Login history fetched successfully',
        'users' => $users ?: []
    ]);
} catch (Exception $e) {
    error_log($e->getMessage());

    echo json_encode([
        'status' => 'Error',
        'message' => 'Database query failed',
        'error' => $e->getMessage()
    ]);
}
?>
