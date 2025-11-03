<?php
header('Content-Type: application/json');

echo json_encode([
    'message' => 'IndoSaga Furniture PHP API',
    'version' => '1.0.0',
    'endpoints' => [
        'GET /api/database.php' => 'Setup database tables',
        'GET /api/products.php' => 'Get all products',
        'GET /api/products.php?id={id}' => 'Get single product',
        'POST /api/products.php' => 'Create product',
        'PUT /api/products.php?id={id}' => 'Update product',
        'DELETE /api/products.php?id={id}' => 'Delete product',
        'GET /api/categories.php' => 'Get all categories',
        'POST /api/categories.php' => 'Create category',
        'GET /api/cart.php?userId={id}' => 'Get user cart',
        'POST /api/cart.php' => 'Add to cart',
        'PUT /api/cart.php?id={id}' => 'Update cart item',
        'DELETE /api/cart.php?id={id}' => 'Remove from cart',
        'GET /api/orders.php?userId={id}' => 'Get user orders',
        'GET /api/orders.php?userId={id}&id={orderId}' => 'Get single order',
        'POST /api/orders.php' => 'Create order'
    ]
]);
?>
