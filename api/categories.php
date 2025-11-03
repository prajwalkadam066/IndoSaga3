<?php
require_once 'config.php';

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET - Fetch all categories
if ($method === 'GET') {
    $result = $conn->query("SELECT * FROM categories ORDER BY name ASC");
    
    $categories = [];
    while ($row = $result->fetch_assoc()) {
        $categories[] = $row;
    }
    
    sendJSON($categories);
}

// POST - Create new category
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $conn->prepare("INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $data['name'], $data['slug'], $data['description']);
    
    if ($stmt->execute()) {
        sendJSON(['id' => $conn->insert_id, 'message' => 'Category created successfully'], 201);
    } else {
        sendError('Failed to create category: ' . $stmt->error, 500);
    }
}

$conn->close();
?>
