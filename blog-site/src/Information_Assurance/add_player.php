<?php

// Set CORS headers to allow cross-origin requests
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Database connection settings
$host = 'localhost:3306';
$dbname = 'user_system';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database connection failed.']);
    exit();
}

// Debugging (Optional - Uncomment to debug request data)
// error_log("POST Data: " . json_encode($_POST));
// error_log("FILES Data: " . json_encode($_FILES));

// Validate required fields
$requiredFields = ['name', 'year', 'team', 'sport', 'height', 'weight', 'age'];
foreach ($requiredFields as $field) {
    if (!isset($_POST[$field]) || trim($_POST[$field]) === '') {
        echo json_encode(['status' => 'error', 'message' => "Field '$field' is required."]);
        exit();
    }
}

// Get input data
$name = htmlspecialchars(trim($_POST['name']));
$year = htmlspecialchars(trim($_POST['year']));
$team = htmlspecialchars(trim($_POST['team']));
$sport = htmlspecialchars(trim($_POST['sport']));

// Don't sanitize height as it may contain special characters like apostrophes
$height = trim($_POST['height']); // Raw input without htmlspecialchars
$weight = htmlspecialchars(trim($_POST['weight']));
$age = htmlspecialchars(trim($_POST['age']));

// Handle image upload
$image_url = null; // Default to null
if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
    $uploadDir = "uploads/";
    $baseUrl = "http://localhost/Information_Assurance/uploads/";
    $imageExtension = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));
    $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif'];

    if (!in_array($imageExtension, $allowedExtensions)) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid image format.']);
        exit();
    }

    if ($_FILES['image']['size'] > 2 * 1024 * 1024) { // 2MB limit
        echo json_encode(['status' => 'error', 'message' => 'Image size exceeds 2MB limit.']);
        exit();
    }

    if (!file_exists($uploadDir) && !mkdir($uploadDir, 0777, true)) {
        echo json_encode(['status' => 'error', 'message' => 'Failed to create upload directory.']);
        exit();
    }

    $uniqueFileName = uniqid('player_', true) . '.' . $imageExtension;
    $targetFile = $uploadDir . $uniqueFileName;

    if (move_uploaded_file($_FILES['image']['tmp_name'], $targetFile)) {
        $image_url = $baseUrl . $uniqueFileName;
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to upload image.']);
        exit();
    }
}

// Insert player data into database
$sql = "INSERT INTO players (name, year, team, sport, height, weight, age, image_url) 
        VALUES (:name, :year, :team, :sport, :height, :weight, :age, :image_url)";
$stmt = $pdo->prepare($sql);

try {
    $stmt->execute([
        ':name' => $name,
        ':year' => $year,
        ':team' => $team,
        ':sport' => $sport,
        ':height' => $height, // Insert the raw height value
        ':weight' => $weight,
        ':age' => $age,
        ':image_url' => $image_url // Can be NULL if no image is uploaded
    ]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Player added successfully!',
        'newPlayer' => [
            'name' => $name,
            'year' => $year,
            'team' => $team,
            'sport' => $sport,
            'height' => $height,
            'weight' => $weight,
            'age' => $age,
            'imageUrl' => $image_url
        ]
    ]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Failed to add player.']);
}

?>
