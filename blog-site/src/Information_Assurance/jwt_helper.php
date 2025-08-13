<?php
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

require 'vendor/autoload.php'; // Include JWT library (Install with Composer: `composer require firebase/php-jwt`)

// Secret key for JWT (keep this secure)
$secret_key = "your_secret_key_here"; 

// Function to generate JWT
function generate_jwt($payload, $exp_time = 3600) {
    global $secret_key;
    $issued_at = time();
    $expiration = $issued_at + $exp_time; // Token expires in 1 hour

    $token_payload = array_merge($payload, [
        "iat" => $issued_at,
        "exp" => $expiration
    ]);

    return JWT::encode($token_payload, $secret_key, 'HS256');
}

// Function to verify JWT
function verify_jwt($token) {
    global $secret_key;
    try {
        return JWT::decode($token, new Key($secret_key, 'HS256'));
    } catch (Exception $e) {
        return false;
    }
}
?>
