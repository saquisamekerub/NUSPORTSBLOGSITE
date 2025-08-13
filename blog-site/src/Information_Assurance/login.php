<?php
session_start();

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

include 'dbconnection.php'; // Database connection

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input, true);

    if (!$data || !isset($data['email'], $data['password'])) {
        echo json_encode(['status' => 'Error', 'message' => 'Invalid input']);
        exit;
    }

    $user_email = $data['email'];
    $user_password = $data['password'];

    try {
        // Fetch user from the database
        $stmt = $conn->prepare("SELECT * FROM user WHERE email = :email");
        $stmt->bindParam(':email', $user_email);
        $stmt->execute();
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && password_verify($user_password, $user['password'])) {
            // Store user session
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['role'] = $user['role'];
            $_SESSION['status'] = $user['status'];

            // Log login history
            $logStmt = $conn->prepare("INSERT INTO login_history (user_id) VALUES (:user_id)");
            $logStmt->bindParam(':user_id', $user['id']);
            $logStmt->execute();

            echo json_encode([
                'status' => $user['role'] === 'Admin' ? 'Admin' : 'Success',
                'message' => 'Login successful',
                'user_id' => $user['id'],
                'username' => $user['username'],
                'session_token' => session_id()
            ]);
        } else {
            echo json_encode(['status' => 'Error', 'message' => 'Invalid email or password']);
        }
    } catch (Exception $e) {
        error_log($e->getMessage());
        echo json_encode(['status' => 'Error', 'message' => 'Database query failed']);
    }
} else {
    echo json_encode(['status' => 'Error', 'message' => 'Invalid request method']);
}
?>
