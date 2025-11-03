<?php
require_once 'config.php';

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET - Fetch cart items for user
if ($method === 'GET') {
    $userId = intval($_GET['userId'] ?? 0);
    
    if (!$userId) {
        sendError('User ID required', 400);
    }
    
    $stmt = $conn->prepare("
        SELECT c.*, p.name, p.price, p.image_url, p.stock 
        FROM cart_items c 
        JOIN products p ON c.product_id = p.id 
        WHERE c.user_id = ?
    ");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $items = [];
    while ($row = $result->fetch_assoc()) {
        $items[] = $row;
    }
    
    sendJSON($items);
}

// POST - Add item to cart
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $conn->prepare("
        INSERT INTO cart_items (user_id, product_id, quantity) 
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE quantity = quantity + ?
    ");
    
    $stmt->bind_param("iiii", $data['userId'], $data['productId'], $data['quantity'], $data['quantity']);
    
    if ($stmt->execute()) {
        sendJSON(['message' => 'Item added to cart'], 201);
    } else {
        sendError('Failed to add item: ' . $stmt->error, 500);
    }
}

// PUT - Update cart item quantity
if ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    $id = intval($_GET['id'] ?? 0);
    
    if (!$id) {
        sendError('Cart item ID required', 400);
    }
    
    $stmt = $conn->prepare("UPDATE cart_items SET quantity = ? WHERE id = ?");
    $stmt->bind_param("ii", $data['quantity'], $id);
    
    if ($stmt->execute()) {
        sendJSON(['message' => 'Cart updated']);
    } else {
        sendError('Failed to update cart: ' . $stmt->error, 500);
    }
}

// DELETE - Remove item from cart
if ($method === 'DELETE') {
    $id = intval($_GET['id'] ?? 0);
    
    if (!$id) {
        sendError('Cart item ID required', 400);
    }
    
    $stmt = $conn->prepare("DELETE FROM cart_items WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        sendJSON(['message' => 'Item removed from cart']);
    } else {
        sendError('Failed to remove item: ' . $stmt->error, 500);
    }
}

$conn->close();
?>
