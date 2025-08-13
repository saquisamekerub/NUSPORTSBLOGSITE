<?php
// Include database connection
include('dbconnection.php');

// Check if required parameters are set
if (!isset($_POST['id']) || !isset($_POST['status'])) {
    echo json_encode(['message' => 'Invalid input']);
    exit();
}

// Retrieve data from POST request
$id = $_POST['id'];
$status = $_POST['status'];

// Update the status in the database
try {
    // Prepare the update query
    $sql = "UPDATE blogs SET status = :status WHERE id = :id";
    $stmt = $conn->prepare($sql);

    // Bind parameters
    $stmt->bindParam(':status', $status);
    $stmt->bindParam(':id', $id);

    // Execute the query
    if ($stmt->execute()) {
        echo json_encode(['message' => 'Status updated successfully']);
    } else {
        echo json_encode(['message' => 'Failed to update status']);
    }

} catch (PDOException $e) {
    echo json_encode(['message' => 'Error: ' . $e->getMessage()]);
}
