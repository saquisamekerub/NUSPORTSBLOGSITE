<?php
    // Show errors for debugging
    error_reporting(E_ALL);
    ini_set('display_errors', 1);

    // Allow all origins (for testing)
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization");
    header("Content-Type: application/json; charset=UTF-8");

    // Handle preflight OPTIONS request
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204); // No Content
        exit();
    }

    // Database connection
    $host = 'localhost:3306';
    $dbname = 'user_system';
    $username = 'root';
    $password = '';

    try {
        $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database connection failed: ' . $e->getMessage()]);
        exit();
    }

    // Check if it's a POST request (add a reply)
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Get JSON data from POST request
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate input
        if (!isset($data['comment_id'], $data['author'], $data['content'])) {
            echo json_encode(['status' => 'error', 'message' => 'Invalid data provided']);
            exit();
        }

        $comment_id = $data['comment_id'];
        $author = $data['author'];
        $content = $data['content'];
        $created_at = date('Y-m-d H:i:s');

        // Insert reply into database
        try {
            $sql = "INSERT INTO replies (comment_id, author, content, created_at) 
                    VALUES (:comment_id, :author, :content, :created_at)";
            $stmt = $pdo->prepare($sql);
            $stmt->bindParam(':comment_id', $comment_id);
            $stmt->bindParam(':author', $author);
            $stmt->bindParam(':content', $content);
            $stmt->bindParam(':created_at', $created_at);

            if ($stmt->execute()) {
                // Return the inserted reply data
                $reply_id = $pdo->lastInsertId(); // Get the ID of the last inserted reply
                $reply = [
                    'reply_id' => $reply_id,
                    'comment_id' => $comment_id,
                    'author' => $author,
                    'content' => $content,
                    'created_at' => $created_at
                ];
                echo json_encode(['status' => 'success', 'message' => 'Reply added successfully', 'reply' => $reply]);
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Failed to add reply']);
            }
        } catch (PDOException $e) {
            echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
        }
    }

    // Check if it's a GET request (fetch comments and replies)
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Fetch all comments and their replies
        try {
            $sql = "SELECT c.comment_id, c.content AS comment_content, r.reply_id, r.author, r.content AS reply_content, r.created_at 
                    FROM comments c
                    LEFT JOIN replies r ON c.comment_id = r.comment_id
                    ORDER BY c.comment_id, r.created_at";

            $stmt = $pdo->prepare($sql);
            $stmt->execute();

            $comments = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $comments[$row['comment_id']]['comment_content'] = $row['comment_content'];
                $comments[$row['comment_id']]['replies'][] = [
                    'reply_id' => $row['reply_id'],
                    'author' => $row['author'],
                    'content' => $row['reply_content'],
                    'created_at' => $row['created_at']
                ];
            }

            echo json_encode($comments);
        } catch (PDOException $e) {
            echo json_encode(['status' => 'error', 'message' => 'Failed to fetch comments and replies']);
        }
    }
?>
