
<?php
// Allow cross-origin requests from specific domains (update in production for security)
header("Access-Control-Allow-Origin: *"); // Change to a specific domain in production
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Include database connection
require_once 'dbconnection.php';

// Include Google API Client Library (ensure you've installed it via Composer)
require_once 'vendor/autoload.php';

use Google\Client;

// Create Google Client
$client = new Client();
$client->setClientId("810276779629-avqp1iil1m3nvk9167tp2kkhqjq8p2uv.apps.googleusercontent.com"); // Replace with your actual Google Client ID

// Get the raw POST data from the request body
$data = json_decode(file_get_contents("php://input"));

// Check if the token is present in the request body
if (!isset($data->token)) {
    echo json_encode(["status" => "Error", "message" => "Token not received"]);
    exit();
}

// Verify the ID token using the Google Client
$payload = null;
try {
    $payload = $client->verifyIdToken($data->token);
} catch (Exception $e) {
    echo json_encode(["status" => "Error", "message" => "Error verifying token: " . $e->getMessage()]);
    exit();
}

// Check if token verification was successful
if ($payload) {
    $google_id = $payload["sub"]; // Google ID (unique identifier)
    $name = $payload["name"]; // User's name
    $email = $payload["email"]; // User's email address

    try {
        // Check if the user exists in the database
        $stmt = $conn->prepare("SELECT id FROM user WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user) {
            // User exists, return user ID
            echo json_encode(["status" => "Success", "id" => $user["id"]]);
        } else {
            // User does not exist, create a new account
            $stmt = $conn->prepare("INSERT INTO user (username, email, password, role) VALUES (?, ?, ?, ?)");
            $defaultPassword = password_hash($google_id, PASSWORD_DEFAULT); // Generate a default password
            $role = 'User'; // Default role

            $stmt->execute([$name, $email, $defaultPassword, $role]);

            // Retrieve new user ID
            $newUserId = $conn->lastInsertId();

            echo json_encode(["status" => "NewUser", "id" => $newUserId, "name" => $name, "email" => $email]);
        }
    } catch (PDOException $e) {
        echo json_encode(["status" => "Error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "Error", "message" => "Invalid Google Token"]);
}
?>
