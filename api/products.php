<?php
require_once 'config.php';

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

// GET - Fetch all products or single product
if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $id = intval($_GET['id']);
        $stmt = $conn->prepare("SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($row = $result->fetch_assoc()) {
            sendJSON($row);
        } else {
            sendError('Product not found', 404);
        }
    } else {
        $category = $_GET['category'] ?? null;
        $search = $_GET['search'] ?? null;
        
        $sql = "SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1";
        $params = [];
        $types = "";
        
        if ($category) {
            $sql .= " AND c.slug = ?";
            $params[] = $category;
            $types .= "s";
        }
        
        if ($search) {
            $sql .= " AND (p.name LIKE ? OR p.description LIKE ?)";
            $searchTerm = "%$search%";
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $types .= "ss";
        }
        
        $sql .= " ORDER BY p.created_at DESC";
        
        if ($params) {
            $stmt = $conn->prepare($sql);
            $stmt->bind_param($types, ...$params);
            $stmt->execute();
            $result = $stmt->get_result();
        } else {
            $result = $conn->query($sql);
        }
        
        $products = [];
        while ($row = $result->fetch_assoc()) {
            $products[] = $row;
        }
        
        sendJSON($products);
    }
}

// POST - Create new product
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $stmt = $conn->prepare("INSERT INTO products (name, description, price, original_price, category_id, image_url, stock, is_featured, is_flash_deal, flash_deal_ends) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    
    $stmt->bind_param(
        "ssddisisss",
        $data['name'],
        $data['description'],
        $data['price'],
        $data['original_price'],
        $data['category_id'],
        $data['image_url'],
        $data['stock'],
        $data['is_featured'],
        $data['is_flash_deal'],
        $data['flash_deal_ends']
    );
    
    if ($stmt->execute()) {
        sendJSON(['id' => $conn->insert_id, 'message' => 'Product created successfully'], 201);
    } else {
        sendError('Failed to create product: ' . $stmt->error, 500);
    }
}

// PUT - Update product
if ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    $id = intval($_GET['id'] ?? 0);
    
    if (!$id) {
        sendError('Product ID required', 400);
    }
    
    $stmt = $conn->prepare("UPDATE products SET name=?, description=?, price=?, original_price=?, category_id=?, image_url=?, stock=?, is_featured=?, is_flash_deal=?, flash_deal_ends=? WHERE id=?");
    
    $stmt->bind_param(
        "ssddisissi",
        $data['name'],
        $data['description'],
        $data['price'],
        $data['original_price'],
        $data['category_id'],
        $data['image_url'],
        $data['stock'],
        $data['is_featured'],
        $data['is_flash_deal'],
        $data['flash_deal_ends'],
        $id
    );
    
    if ($stmt->execute()) {
        sendJSON(['message' => 'Product updated successfully']);
    } else {
        sendError('Failed to update product: ' . $stmt->error, 500);
    }
}

// DELETE - Delete product
if ($method === 'DELETE') {
    $id = intval($_GET['id'] ?? 0);
    
    if (!$id) {
        sendError('Product ID required', 400);
    }
    
    $stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        sendJSON(['message' => 'Product deleted successfully']);
    } else {
        sendError('Failed to delete product: ' . $stmt->error, 500);
    }
}

$conn->close();
?>
