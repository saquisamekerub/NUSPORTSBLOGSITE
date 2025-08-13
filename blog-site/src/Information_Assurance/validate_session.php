<?php
session_start();

// Access-Control-Allow-Headers and other headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

include 'dbconnection.php'; // Database connection

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);

    if (isset($data->session_id)) {
        // Here you would check if the session ID is valid
        // Example: Check if the session ID exists in the database or if the session is still active
        if (session_id() === $data->session_id) {
            echo json_encode(['status' => 'Valid']); // Session is valid
        } else {
            echo json_encode(['status' => 'Invalid']); // Session is invalid
        }
    } else {
        echo json_encode(['status' => 'Error', 'message' => 'Session ID is required']);
    }
} else {
    echo json_encode(['status' => 'Error', 'message' => 'Invalid request method']);
}
