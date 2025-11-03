<?php
require_once 'config.php';

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET - Fetch orders for user
if ($method === 'GET') {
    $userId = intval($_GET['userId'] ?? 0);
    
    if (!$userId) {
        sendError('User ID required', 400);
    }
    
    if (isset($_GET['id'])) {
        $orderId = intval($_GET['id']);
        
        // Fetch order with items
        $stmt = $conn->prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?");
        $stmt->bind_param("ii", $orderId, $userId);
        $stmt->execute();
        $order = $stmt->get_result()->fetch_assoc();
        
        if (!$order) {
            sendError('Order not found', 404);
        }
        
        // Fetch order items
        $stmt = $conn->prepare("
            SELECT oi.*, p.name, p.image_url 
            FROM order_items oi 
            JOIN products p ON oi.product_id = p.id 
            WHERE oi.order_id = ?
        ");
        $stmt->bind_param("i", $orderId);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $items = [];
        while ($row = $result->fetch_assoc()) {
            $items[] = $row;
        }
        
        $order['items'] = $items;
        sendJSON($order);
    } else {
        // Fetch all orders for user
        $stmt = $conn->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $orders = [];
        while ($row = $result->fetch_assoc()) {
            $orders[] = $row;
        }
        
        sendJSON($orders);
    }
}

// POST - Create new order
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $conn->begin_transaction();
    
    try {
        // Create order
        $stmt = $conn->prepare("
            INSERT INTO orders (user_id, total, status, payment_id, payment_status, shipping_address) 
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->bind_param(
            "idssss",
            $data['userId'],
            $data['total'],
            $data['status'],
            $data['paymentId'],
            $data['paymentStatus'],
            $data['shippingAddress']
        );
        
        $stmt->execute();
        $orderId = $conn->insert_id;
        
        // Add order items
        $stmt = $conn->prepare("
            INSERT INTO order_items (order_id, product_id, quantity, price) 
            VALUES (?, ?, ?, ?)
        ");
        
        foreach ($data['items'] as $item) {
            $stmt->bind_param("iiid", $orderId, $item['productId'], $item['quantity'], $item['price']);
            $stmt->execute();
        }
        
        // Clear cart
        $stmt = $conn->prepare("DELETE FROM cart_items WHERE user_id = ?");
        $stmt->bind_param("i", $data['userId']);
        $stmt->execute();
        
        $conn->commit();
        sendJSON(['id' => $orderId, 'message' => 'Order created successfully'], 201);
        
    } catch (Exception $e) {
        $conn->rollback();
        sendError('Failed to create order: ' . $e->getMessage(), 500);
    }
}

$conn->close();
?>
