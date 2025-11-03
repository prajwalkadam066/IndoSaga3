import {
  type User,
  type UpsertUser,
  type Product,
  type InsertProduct,
  type Category,
  type InsertCategory,
  type Subcategory,
  type InsertSubcategory,
  type CartItem,
  type InsertCartItem,
  type WishlistItem,
  type InsertWishlistItem,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type ContactInquiry,
  type InsertContactInquiry,
  type ProductReview,
  type InsertProductReview,
  type ProductQuestion,
  type InsertProductQuestion,
} from "@shared/schema";
import { IStorage } from "./storage";
import { query, RowDataPacket, ResultSetHeader } from "./mysql-db";
import crypto from 'crypto';
import {
  mapRowToProduct,
  mapRowToUser,
  mapRowToCategory,
  mapRowToSubcategory,
  mapRowToCartItem,
  mapRowToWishlistItem,
  mapRowToOrder,
  mapRowToOrderItem,
  mapRowToContactInquiry,
  mapRowToProductReview,
  mapRowToProductQuestion
} from "./mysql-mapper";

function generateId(): string {
  return crypto.randomUUID();
}

export class MySQLStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    return rows[0] ? mapRowToUser(rows[0]) : undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0] ? mapRowToUser(rows[0]) : undefined;
  }

  async createUser(user: User): Promise<User> {
    await query(
      `INSERT INTO users (id, email, name, first_name, last_name, phone, address, profile_image_url, password_hash, provider)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user.id, user.email, user.name, user.firstName, user.lastName, user.phone, user.address, user.profileImageUrl, user.passwordHash, user.provider]
    );
    return user;
  }

  async upsertUser(user: UpsertUser): Promise<User> {
    const existingUser = await this.getUserByEmail(user.email);
    
    if (existingUser) {
      await query(
        `UPDATE users SET 
          name = COALESCE(?, name),
          first_name = COALESCE(?, first_name),
          last_name = COALESCE(?, last_name),
          phone = COALESCE(?, phone),
          address = COALESCE(?, address),
          profile_image_url = COALESCE(?, profile_image_url),
          provider = COALESCE(?, provider),
          updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [user.name, user.firstName, user.lastName, user.phone, user.address, user.profileImageUrl, user.provider, existingUser.id]
      );
      return (await this.getUser(existingUser.id))!;
    } else {
      const newUser: User = {
        id: generateId(),
        email: user.email,
        name: user.name || null,
        firstName: user.firstName || null,
        lastName: user.lastName || null,
        phone: user.phone || null,
        address: user.address || null,
        profileImageUrl: user.profileImageUrl || null,
        passwordHash: null,
        provider: user.provider || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      return await this.createUser(newUser);
    }
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    const rows = await query<RowDataPacket[]>('SELECT * FROM categories ORDER BY name');
    return rows.map(mapRowToCategory);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const id = generateId();
    await query(
      'INSERT INTO categories (id, name, description) VALUES (?, ?, ?)',
      [id, category.name, category.description || null]
    );
    const result = await query<RowDataPacket[]>('SELECT * FROM categories WHERE id = ?', [id]);
    return mapRowToCategory(result[0]);
  }

  // Subcategory operations
  async getSubcategories(categoryId?: string): Promise<Subcategory[]> {
    if (categoryId) {
      const rows = await query<RowDataPacket[]>(
        'SELECT * FROM subcategories WHERE category_id = ? ORDER BY name',
        [categoryId]
      );
      return rows.map(mapRowToSubcategory);
    }
    const rows = await query<RowDataPacket[]>('SELECT * FROM subcategories ORDER BY name');
    return rows.map(mapRowToSubcategory);
  }

  async createSubcategory(subcategory: InsertSubcategory): Promise<Subcategory> {
    const id = generateId();
    await query(
      'INSERT INTO subcategories (id, name, category_id, description, image_url) VALUES (?, ?, ?, ?, ?)',
      [id, subcategory.name, subcategory.categoryId, subcategory.description || null, subcategory.imageUrl || null]
    );
    const result = await query<RowDataPacket[]>('SELECT * FROM subcategories WHERE id = ?', [id]);
    return mapRowToSubcategory(result[0]);
  }

  // Product operations
  async getProducts(filters?: {
    search?: string;
    categoryId?: string;
    subcategoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
    isDeal?: boolean;
  }): Promise<Product[]> {
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params: any[] = [];

    if (filters?.search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm);
    }

    if (filters?.categoryId) {
      sql += ' AND category_id = ?';
      params.push(filters.categoryId);
    }

    if (filters?.subcategoryId) {
      sql += ' AND subcategory_id = ?';
      params.push(filters.subcategoryId);
    }

    if (filters?.minPrice !== undefined) {
      sql += ' AND price >= ?';
      params.push(filters.minPrice);
    }

    if (filters?.maxPrice !== undefined) {
      sql += ' AND price <= ?';
      params.push(filters.maxPrice);
    }

    if (filters?.featured !== undefined) {
      sql += ' AND featured = ?';
      params.push(filters.featured);
    }

    if (filters?.isDeal !== undefined) {
      sql += ' AND is_deal = ?';
      params.push(filters.isDeal);
    }

    sql += ' ORDER BY created_at DESC';

    const rows = await query<RowDataPacket[]>(sql, params);
    return rows.map(row => mapRowToProduct(row));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const rows = await query<RowDataPacket[]>('SELECT * FROM products WHERE id = ?', [id]);
    if (rows.length === 0) return undefined;
    return mapRowToProduct(rows[0]);
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return this.getProducts({ featured: true });
  }

  async getDealProducts(): Promise<Product[]> {
    return this.getProducts({ isDeal: true });
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = generateId();
    await query(
      `INSERT INTO products (id, name, description, price, original_price, category_id, subcategory_id, 
        image_url, images, in_stock, stock, featured, is_deal, deal_price, deal_expiry)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        product.name,
        product.description || null,
        product.price,
        product.originalPrice || null,
        product.categoryId || null,
        product.subcategoryId || null,
        product.imageUrl || null,
        product.images ? JSON.stringify(product.images) : null,
        product.inStock ?? true,
        product.stock ?? 0,
        product.featured ?? false,
        product.isDeal ?? false,
        product.dealPrice || null,
        product.dealExpiry || null
      ]
    );
    return (await this.getProduct(id))!;
  }

  // Cart operations
  async getCartItems(userId: string): Promise<(CartItem & { product: Product })[]> {
    const rows = await query<RowDataPacket[]>(
      `SELECT 
        c.id as cart_id, c.user_id as cart_user_id, c.product_id as cart_product_id, 
        c.quantity as cart_quantity, c.created_at as cart_created_at,
        p.id, p.name, p.description, p.price, p.original_price, p.category_id, p.subcategory_id,
        p.image_url, p.images, p.in_stock, p.stock, p.featured, p.is_deal, p.deal_price, 
        p.deal_expiry, p.created_at, p.updated_at
       FROM cart_items c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [userId]
    );
    return rows.map(row => ({
      id: row.cart_id,
      userId: row.cart_user_id,
      productId: row.cart_product_id,
      quantity: row.cart_quantity,
      createdAt: row.cart_created_at,
      product: mapRowToProduct(row)
    }));
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    const id = generateId();
    await query(
      'INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)',
      [id, item.userId, item.productId, item.quantity || 1]
    );
    const rows = await query<RowDataPacket[]>('SELECT * FROM cart_items WHERE id = ?', [id]);
    return mapRowToCartItem(rows[0]);
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem | undefined> {
    await query('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, id]);
    const rows = await query<RowDataPacket[]>('SELECT * FROM cart_items WHERE id = ?', [id]);
    return rows[0] ? mapRowToCartItem(rows[0]) : undefined;
  }

  async removeFromCart(id: string): Promise<void> {
    await query('DELETE FROM cart_items WHERE id = ?', [id]);
  }

  async clearCart(userId: string): Promise<void> {
    await query('DELETE FROM cart_items WHERE user_id = ?', [userId]);
  }

  // Wishlist operations
  async getWishlistItems(userId: string): Promise<(WishlistItem & { product: Product })[]> {
    const rows = await query<RowDataPacket[]>(
      `SELECT 
        w.id as wishlist_id, w.user_id as wishlist_user_id, w.product_id as wishlist_product_id,
        w.created_at as wishlist_created_at,
        p.id, p.name, p.description, p.price, p.original_price, p.category_id, p.subcategory_id,
        p.image_url, p.images, p.in_stock, p.stock, p.featured, p.is_deal, p.deal_price,
        p.deal_expiry, p.created_at, p.updated_at
       FROM wishlist_items w
       JOIN products p ON w.product_id = p.id
       WHERE w.user_id = ?`,
      [userId]
    );
    return rows.map(row => ({
      id: row.wishlist_id,
      userId: row.wishlist_user_id,
      productId: row.wishlist_product_id,
      createdAt: row.wishlist_created_at,
      product: mapRowToProduct(row)
    }));
  }

  async addToWishlist(item: InsertWishlistItem): Promise<WishlistItem> {
    const id = generateId();
    await query(
      'INSERT INTO wishlist_items (id, user_id, product_id) VALUES (?, ?, ?)',
      [id, item.userId, item.productId]
    );
    const rows = await query<RowDataPacket[]>('SELECT * FROM wishlist_items WHERE id = ?', [id]);
    return mapRowToWishlistItem(rows[0]);
  }

  async removeFromWishlist(userId: string, productId: string): Promise<void> {
    await query('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?', [userId, productId]);
  }

  // Order operations
  async createOrder(order: InsertOrder): Promise<Order> {
    const id = generateId();
    await query(
      `INSERT INTO orders (id, user_id, total, status, payment_id, payment_status, payment_method,
        razorpay_order_id, razorpay_payment_id, razorpay_signature,
        customer_name, customer_phone, customer_email, shipping_address, pincode, tracking_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        order.userId,
        order.total,
        order.status || 'pending',
        order.paymentId || null,
        order.paymentStatus || 'pending',
        order.paymentMethod || null,
        order.razorpayOrderId || null,
        order.razorpayPaymentId || null,
        order.razorpaySignature || null,
        order.customerName,
        order.customerPhone,
        order.customerEmail || null,
        order.shippingAddress,
        order.pincode,
        order.trackingId || null
      ]
    );
    const rows = await query<RowDataPacket[]>('SELECT * FROM orders WHERE id = ?', [id]);
    return mapRowToOrder(rows[0]);
  }

  async addOrderItems(orderItems: InsertOrderItem[]): Promise<OrderItem[]> {
    const results: OrderItem[] = [];
    for (const item of orderItems) {
      const id = generateId();
      await query(
        'INSERT INTO order_items (id, order_id, product_id, quantity, price) VALUES (?, ?, ?, ?, ?)',
        [id, item.orderId, item.productId, item.quantity, item.price]
      );
      const rows = await query<RowDataPacket[]>('SELECT * FROM order_items WHERE id = ?', [id]);
      results.push(mapRowToOrderItem(rows[0]));
    }
    return results;
  }

  async getOrders(userId: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] })[]> {
    const orders = await query<RowDataPacket[]>(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    const results: (Order & { orderItems: (OrderItem & { product: Product })[] })[] = [];
    for (const order of orders) {
      const items = await query<RowDataPacket[]>(
        `SELECT 
          oi.id as item_id, oi.order_id as item_order_id, oi.product_id as item_product_id,
          oi.quantity as item_quantity, oi.price as item_price, oi.created_at as item_created_at,
          p.id, p.name, p.description, p.price, p.original_price, p.category_id, p.subcategory_id,
          p.image_url, p.images, p.in_stock, p.stock, p.featured, p.is_deal, p.deal_price,
          p.deal_expiry, p.created_at, p.updated_at
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [order.id]
      );

      results.push({
        ...mapRowToOrder(order),
        orderItems: items.map(item => ({
          id: item.item_id,
          orderId: item.item_order_id,
          productId: item.item_product_id,
          quantity: item.item_quantity,
          price: item.item_price,
          createdAt: item.item_created_at,
          product: mapRowToProduct(item)
        }))
      });
    }

    return results;
  }

  async getOrder(id: string): Promise<(Order & { orderItems: (OrderItem & { product: Product })[] }) | undefined> {
    const orders = await query<RowDataPacket[]>('SELECT * FROM orders WHERE id = ?', [id]);
    if (orders.length === 0) return undefined;

    const order = orders[0];
    const items = await query<RowDataPacket[]>(
      `SELECT 
        oi.id as item_id, oi.order_id as item_order_id, oi.product_id as item_product_id,
        oi.quantity as item_quantity, oi.price as item_price, oi.created_at as item_created_at,
        p.id, p.name, p.description, p.price, p.original_price, p.category_id, p.subcategory_id,
        p.image_url, p.images, p.in_stock, p.stock, p.featured, p.is_deal, p.deal_price,
        p.deal_expiry, p.created_at, p.updated_at
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [id]
    );

    return {
      ...mapRowToOrder(order),
      orderItems: items.map(item => ({
        id: item.item_id,
        orderId: item.item_order_id,
        productId: item.item_product_id,
        quantity: item.item_quantity,
        price: item.item_price,
        createdAt: item.item_created_at,
        product: mapRowToProduct(item)
      }))
    };
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    await query('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, id]);
    const rows = await query<RowDataPacket[]>('SELECT * FROM orders WHERE id = ?', [id]);
    return rows[0] ? mapRowToOrder(rows[0]) : undefined;
  }

  // Contact operations
  async createContactInquiry(inquiry: InsertContactInquiry): Promise<ContactInquiry> {
    const id = generateId();
    await query(
      'INSERT INTO contact_inquiries (id, first_name, last_name, email, phone, inquiry_type, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, inquiry.firstName, inquiry.lastName, inquiry.email, inquiry.phone || null, inquiry.inquiryType, inquiry.message, 'new']
    );
    const rows = await query<RowDataPacket[]>('SELECT * FROM contact_inquiries WHERE id = ?', [id]);
    return mapRowToContactInquiry(rows[0]);
  }

  // Review operations
  async getProductReviews(productId: string): Promise<ProductReview[]> {
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM product_reviews WHERE product_id = ? ORDER BY created_at DESC',
      [productId]
    );
    return rows.map(mapRowToProductReview);
  }

  async createProductReview(review: InsertProductReview): Promise<ProductReview> {
    const id = generateId();
    await query(
      'INSERT INTO product_reviews (id, product_id, user_id, user_name, rating, comment, images) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, review.productId, review.userId, review.userName, review.rating, review.comment || null, review.images ? JSON.stringify(review.images) : null]
    );
    return (await this.getProductReviews(review.productId)).find(r => r.id === id)!;
  }

  // Q&A operations
  async getProductQuestions(productId: string): Promise<ProductQuestion[]> {
    const rows = await query<RowDataPacket[]>(
      'SELECT * FROM product_questions WHERE product_id = ? ORDER BY created_at DESC',
      [productId]
    );
    return rows.map(mapRowToProductQuestion);
  }

  async createProductQuestion(question: InsertProductQuestion): Promise<ProductQuestion> {
    const id = generateId();
    await query(
      'INSERT INTO product_questions (id, product_id, user_id, user_name, user_email, question, is_public) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, question.productId, question.userId || null, question.userName, question.userEmail || null, question.question, question.isPublic ?? true]
    );
    const rows = await query<RowDataPacket[]>('SELECT * FROM product_questions WHERE id = ?', [id]);
    return mapRowToProductQuestion(rows[0]);
  }

  async updateProductQuestion(id: string, data: Partial<ProductQuestion>): Promise<ProductQuestion | undefined> {
    const updates: string[] = [];
    const params: any[] = [];

    if (data.answer !== undefined) {
      updates.push('answer = ?');
      params.push(data.answer);
    }
    if (data.answeredBy !== undefined) {
      updates.push('answered_by = ?');
      params.push(data.answeredBy);
    }
    if (data.answer) {
      updates.push('answered_at = CURRENT_TIMESTAMP');
    }
    updates.push('updated_at = CURRENT_TIMESTAMP');

    if (updates.length === 0) return undefined;

    params.push(id);
    await query(`UPDATE product_questions SET ${updates.join(', ')} WHERE id = ?`, params);
    const rows = await query<RowDataPacket[]>('SELECT * FROM product_questions WHERE id = ?', [id]);
    return rows[0] ? mapRowToProductQuestion(rows[0]) : undefined;
  }
}
