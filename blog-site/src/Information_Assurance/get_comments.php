<?php

$host = 'localhost:3306';
$dbname = 'user_system';
$username = 'root';
$password = '';

// Establish the PDO connection
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $blog_id = $_GET['blog_id'];

    // SQL query to get comments and their replies
    $sql = "
        SELECT c.comment_id, c.author AS comment_author, c.content AS comment_content, c.created_at AS comment_created_at,
               r.reply_id, r.author AS reply_author, r.content AS reply_content, r.created_at AS reply_created_at
        FROM comments c
        LEFT JOIN replies r ON c.comment_id = r.comment_id
        WHERE c.blog_id = :blog_id
        ORDER BY c.created_at DESC, r.created_at DESC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->bindParam(':blog_id', $blog_id, PDO::PARAM_INT);
    $stmt->execute();

    $comments = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Organize comments and their replies
    $comment_data = [];

    foreach ($comments as $comment) {
        // If the comment is not already in the array, add it
        if (!isset($comment_data[$comment['comment_id']])) {
            $comment_data[$comment['comment_id']] = [
                'comment_id' => $comment['comment_id'],
                'author' => $comment['comment_author'],
                'content' => $comment['comment_content'],
                'created_at' => $comment['comment_created_at'],
                'replies' => []
            ];
        }

        // Add replies to the respective comment
        if ($comment['reply_id']) {
            $comment_data[$comment['comment_id']]['replies'][] = [
                'reply_id' => $comment['reply_id'],
                'author' => $comment['reply_author'],
                'content' => $comment['reply_content'],
                'created_at' => $comment['reply_created_at']
            ];
        }
    }

    // Re-index the comments to return as an array
    $comments = array_values($comment_data);

    echo json_encode(['status' => 'success', 'comments' => $comments]);
}

?>
