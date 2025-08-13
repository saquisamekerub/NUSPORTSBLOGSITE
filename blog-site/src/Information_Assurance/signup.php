<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

// Handle OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204); // No Content
    exit;
}

include 'dbconnection.php'; // Ensure the DB connection is correct

// Debug: Log the request method
error_log("Request Method: " . $_SERVER['REQUEST_METHOD']);

// Ensure the request method is POST
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get the raw POST data
    $input = file_get_contents("php://input");

    // Log the raw input for debugging purposes
    error_log("Raw input: " . $input);

    // Decode the JSON input
    $data = json_decode($input);

    // Check if json_decode succeeded
    if ($data === null && json_last_error() !== JSON_ERROR_NONE) {
        echo json_encode(['status' => 'Error', 'message' => 'Invalid JSON format']);
        exit;
    }

    // Check if username, email, and password are present
    if (isset($data->username) && isset($data->email)) {
        $username = $data->username;
        $user_email = $data->email;
        $user_password = isset($data->password) ? $data->password : null;
        $role = 'user'; // Default role
        $status = 'Pending'; // Default status

        // Check if username already exists
        $checkUsername = $conn->prepare("SELECT COUNT(*) FROM user WHERE username = :username");
        $checkUsername->bindParam(':username', $username);
        $checkUsername->execute();
        $usernameCount = $checkUsername->fetchColumn();

        if ($usernameCount > 0) {
            echo json_encode(['status' => 'Error', 'message' => 'Username already taken']);
            exit;
        }

        // Check if email already exists
        $checkEmail = $conn->prepare("SELECT COUNT(*) FROM user WHERE email = :email");
        $checkEmail->bindParam(':email', $user_email);
        $checkEmail->execute();
        $emailCount = $checkEmail->fetchColumn();

        if ($emailCount > 0) {
            echo json_encode(['status' => 'Error', 'message' => 'Email already registered']);
            exit;
        }

        // Hash the password if it's not a Google signup
        if ($user_password !== null) {
            $hashed_password = password_hash($user_password, PASSWORD_DEFAULT); // Hash the password
        } else {
            $hashed_password = null; // For Google signup, we don't need to hash
        }

        // Proceed to insert the new user
        $stmt = $conn->prepare("INSERT INTO user (username, email, password, role, status) VALUES (:username, :email, :password, :role, :status)");

        $stmt->bindParam(':username', $username);
        $stmt->bindParam(':email', $user_email);
        $stmt->bindParam(':password', $hashed_password); // Store hashed password if provided
        $stmt->bindParam(':role', $role);
        $stmt->bindParam(':status', $status);

        if ($stmt->execute()) {
            $user_id = $conn->lastInsertId(); // Get the last inserted user ID
            echo json_encode(['status' => 'Success', 'message' => 'User registered successfully', 'user_id' => $user_id]); // Return user_id
        } else {
            echo json_encode(['status' => 'Error', 'message' => 'Failed to register user']);
        }
    } else {
        error_log("Missing data: " . print_r($data, true));
        echo json_encode(['status' => 'Error', 'message' => 'Incomplete form data']);
    }
} else {
    echo json_encode(['status' => 'Error', 'message' => 'Invalid request method']);
}
?>
