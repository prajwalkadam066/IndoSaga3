import type { RowDataPacket } from 'mysql2/promise';

export function mapRowToProduct(row: RowDataPacket): any {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: parseFloat(row.price || '0'),
    originalPrice: row.original_price ? parseFloat(row.original_price) : null,
    categoryId: row.category_id,
    subcategoryId: row.subcategory_id,
    imageUrl: row.image_url,
    images: row.images ? (typeof row.images === 'string' ? JSON.parse(row.images) : row.images) : null,
    inStock: Boolean(row.in_stock),
    stock: row.stock || 0,
    featured: Boolean(row.featured),
    isDeal: Boolean(row.is_deal),
    dealPrice: row.deal_price ? parseFloat(row.deal_price) : null,
    dealExpiry: row.deal_expiry,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function mapRowToUser(row: RowDataPacket): any {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    address: row.address,
    profileImageUrl: row.profile_image_url,
    passwordHash: row.password_hash,
    provider: row.provider,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function mapRowToCategory(row: RowDataPacket): any {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at
  };
}

export function mapRowToSubcategory(row: RowDataPacket): any {
  return {
    id: row.id,
    name: row.name,
    categoryId: row.category_id,
    description: row.description,
    imageUrl: row.image_url,
    createdAt: row.created_at
  };
}

export function mapRowToCartItem(row: RowDataPacket): any {
  return {
    id: row.id,
    userId: row.user_id,
    productId: row.product_id,
    quantity: row.quantity,
    createdAt: row.created_at
  };
}

export function mapRowToWishlistItem(row: RowDataPacket): any {
  return {
    id: row.id,
    userId: row.user_id,
    productId: row.product_id,
    createdAt: row.created_at
  };
}

export function mapRowToOrder(row: RowDataPacket): any {
  return {
    id: row.id,
    userId: row.user_id,
    total: parseFloat(row.total || '0'),
    status: row.status,
    paymentId: row.payment_id,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    razorpayOrderId: row.razorpay_order_id,
    razorpayPaymentId: row.razorpay_payment_id,
    razorpaySignature: row.razorpay_signature,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    shippingAddress: row.shipping_address,
    pincode: row.pincode,
    trackingId: row.tracking_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function mapRowToOrderItem(row: RowDataPacket): any {
  return {
    id: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    quantity: row.quantity,
    price: parseFloat(row.price || '0'),
    createdAt: row.created_at
  };
}

export function mapRowToContactInquiry(row: RowDataPacket): any {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    inquiryType: row.inquiry_type,
    message: row.message,
    status: row.status,
    createdAt: row.created_at
  };
}

export function mapRowToProductReview(row: RowDataPacket): any {
  return {
    id: row.id,
    productId: row.product_id,
    userId: row.user_id,
    userName: row.user_name,
    rating: row.rating,
    comment: row.comment,
    images: row.images ? (typeof row.images === 'string' ? JSON.parse(row.images) : row.images) : null,
    createdAt: row.created_at
  };
}

export function mapRowToProductQuestion(row: RowDataPacket): any {
  return {
    id: row.id,
    productId: row.product_id,
    userId: row.user_id,
    userName: row.user_name,
    userEmail: row.user_email,
    question: row.question,
    answer: row.answer,
    answeredBy: row.answered_by,
    answeredAt: row.answered_at,
    isPublic: Boolean(row.is_public),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
