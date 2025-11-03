import { getDbPool, query, RowDataPacket } from './mysql-db';
import crypto from 'crypto';

function generateId(): string {
  return crypto.randomUUID();
}

export async function seedMySQLDatabase() {
  console.log('Seeding MySQL database...');

  const pool = await getDbPool();

  // Check if data already exists
  const existingCategories = await query<RowDataPacket[]>('SELECT COUNT(*) as count FROM categories');
  if ((existingCategories[0] as any).count > 0) {
    console.log('Database already seeded, skipping...');
    return;
  }

  // Seed Categories
  const categories = [
    { id: generateId(), name: 'Living Room', description: 'Furniture for your living room' },
    { id: generateId(), name: 'Bedroom', description: 'Bedroom furniture collection' },
    { id: generateId(), name: 'Dining Room', description: 'Dining tables and chairs' },
    { id: generateId(), name: 'Office', description: 'Home office furniture' },
    { id: generateId(), name: 'Outdoor', description: 'Outdoor and patio furniture' },
    { id: generateId(), name: 'Pooja', description: 'Pooja and spiritual furniture' }
  ];

  console.log('Inserting categories...');
  for (const category of categories) {
    await query(
      'INSERT INTO categories (id, name, description) VALUES (?, ?, ?)',
      [category.id, category.name, category.description]
    );
  }

  // Seed Subcategories
  const subcategories = [
    // Living Room
    { id: generateId(), name: 'Sofas', categoryId: categories[0].id, imageUrl: '/images/sofa.jpg' },
    { id: generateId(), name: 'Coffee Tables', categoryId: categories[0].id, imageUrl: '/images/table-set.jpg' },
    { id: generateId(), name: 'TV Units', categoryId: categories[0].id, imageUrl: '/images/sofa.jpg' },
    
    // Bedroom
    { id: generateId(), name: 'King Size Beds', categoryId: categories[1].id, imageUrl: '/images/bed.jpg' },
    { id: generateId(), name: 'Queen Size Beds', categoryId: categories[1].id, imageUrl: '/images/bed.jpg' },
    { id: generateId(), name: 'Wardrobes', categoryId: categories[1].id, imageUrl: '/images/table-set.jpg' },
    { id: generateId(), name: 'Dressers', categoryId: categories[1].id, imageUrl: '/images/table-set.jpg' },
    
    // Dining Room
    { id: generateId(), name: 'Dining Tables', categoryId: categories[2].id, imageUrl: '/images/table-set.jpg' },
    { id: generateId(), name: 'Dining Chairs', categoryId: categories[2].id, imageUrl: '/images/chair-set.jpg' },
    { id: generateId(), name: 'Buffets', categoryId: categories[2].id, imageUrl: '/images/table-set.jpg' },
    
    // Office
    { id: generateId(), name: 'Office Desks', categoryId: categories[3].id, imageUrl: '/images/table-set.jpg' },
    { id: generateId(), name: 'Office Chairs', categoryId: categories[3].id, imageUrl: '/images/chair-set.jpg' },
    { id: generateId(), name: 'Bookshelves', categoryId: categories[3].id, imageUrl: '/images/table-set.jpg' },
    
    // Outdoor
    { id: generateId(), name: 'Patio Sets', categoryId: categories[4].id, imageUrl: '/images/chair-set.jpg' },
    { id: generateId(), name: 'Garden Benches', categoryId: categories[4].id, imageUrl: '/images/chair-set.jpg' },
    
    // Pooja
    { id: generateId(), name: 'Pooja Ghar', categoryId: categories[5].id, imageUrl: '/images/table-set.jpg' },
    { id: generateId(), name: 'Pooja Mandir', categoryId: categories[5].id, imageUrl: '/images/table-set.jpg' }
  ];

  console.log('Inserting subcategories...');
  for (const subcat of subcategories) {
    await query(
      'INSERT INTO subcategories (id, name, category_id, image_url) VALUES (?, ?, ?, ?)',
      [subcat.id, subcat.name, subcat.categoryId, subcat.imageUrl]
    );
  }

  // Seed Products
  const products = [
    // Living Room - Sofas
    {
      id: generateId(),
      name: 'Luxury Teak Wood Sofa Set',
      description: 'Premium 3-seater teak wood sofa with cushions',
      price: 89999,
      originalPrice: 120000,
      categoryId: categories[0].id,
      subcategoryId: subcategories[0].id,
      imageUrl: '/images/sofa.jpg',
      images: JSON.stringify(['/images/sofa.jpg', '/images/bed.jpg']),
      inStock: true,
      stock: 15,
      featured: true,
      isDeal: false
    },
    {
      id: generateId(),
      name: 'Classic Wooden Sofa',
      description: 'Traditional wooden sofa with carved details',
      price: 65000,
      originalPrice: 85000,
      categoryId: categories[0].id,
      subcategoryId: subcategories[0].id,
      imageUrl: '/images/sofa.jpg',
      images: JSON.stringify(['/images/sofa.jpg']),
      inStock: true,
      stock: 20,
      featured: false,
      isDeal: true,
      dealPrice: 59000
    },
    
    // Bedroom - King Size Beds
    {
      id: generateId(),
      name: 'Royal King Size Bed',
      description: 'Handcrafted teak wood king size bed with storage',
      price: 125000,
      originalPrice: 150000,
      categoryId: categories[1].id,
      subcategoryId: subcategories[3].id,
      imageUrl: '/images/bed.jpg',
      images: JSON.stringify(['/images/bed.jpg', '/images/sofa.jpg']),
      inStock: true,
      stock: 10,
      featured: true,
      isDeal: false
    },
    {
      id: generateId(),
      name: 'Modern King Bed',
      description: 'Contemporary design king size bed',
      price: 95000,
      categoryId: categories[1].id,
      subcategoryId: subcategories[3].id,
      imageUrl: '/images/bed.jpg',
      images: JSON.stringify(['/images/bed.jpg']),
      inStock: true,
      stock: 12,
      featured: false,
      isDeal: false
    },
    
    // Dining Room - Dining Tables
    {
      id: generateId(),
      name: '6-Seater Dining Table Set',
      description: 'Complete dining set with table and 6 chairs',
      price: 75000,
      originalPrice: 95000,
      categoryId: categories[2].id,
      subcategoryId: subcategories[7].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg', '/images/chair-set.jpg']),
      inStock: true,
      stock: 8,
      featured: true,
      isDeal: true,
      dealPrice: 68000
    },
    {
      id: generateId(),
      name: '4-Seater Dining Table',
      description: 'Compact dining table for 4 people',
      price: 45000,
      categoryId: categories[2].id,
      subcategoryId: subcategories[7].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg']),
      inStock: true,
      stock: 15,
      featured: false,
      isDeal: false
    },
    
    // Dining Chairs
    {
      id: generateId(),
      name: 'Premium Dining Chairs (Set of 4)',
      description: 'Comfortable dining chairs with cushioned seats',
      price: 28000,
      categoryId: categories[2].id,
      subcategoryId: subcategories[8].id,
      imageUrl: '/images/chair-set.jpg',
      images: JSON.stringify(['/images/chair-set.jpg']),
      inStock: true,
      stock: 25,
      featured: false,
      isDeal: false
    },
    
    // Office
    {
      id: generateId(),
      name: 'Executive Office Desk',
      description: 'Large office desk with drawers',
      price: 55000,
      originalPrice: 70000,
      categoryId: categories[3].id,
      subcategoryId: subcategories[10].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg']),
      inStock: true,
      stock: 12,
      featured: true,
      isDeal: false
    },
    {
      id: generateId(),
      name: 'Ergonomic Office Chair',
      description: 'Comfortable office chair with lumbar support',
      price: 18000,
      categoryId: categories[3].id,
      subcategoryId: subcategories[11].id,
      imageUrl: '/images/chair-set.jpg',
      images: JSON.stringify(['/images/chair-set.jpg']),
      inStock: true,
      stock: 30,
      featured: false,
      isDeal: true,
      dealPrice: 15000
    },
    
    // Pooja
    {
      id: generateId(),
      name: 'Traditional Pooja Ghar',
      description: 'Wooden pooja mandir with intricate carvings',
      price: 35000,
      originalPrice: 45000,
      categoryId: categories[5].id,
      subcategoryId: subcategories[15].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg']),
      inStock: true,
      stock: 18,
      featured: true,
      isDeal: false
    },
    {
      id: generateId(),
      name: 'Compact Pooja Mandir',
      description: 'Space-saving pooja mandir for apartments',
      price: 22000,
      categoryId: categories[5].id,
      subcategoryId: subcategories[16].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg']),
      inStock: true,
      stock: 25,
      featured: false,
      isDeal: true,
      dealPrice: 19000
    },
    
    // Additional Featured Products
    {
      id: generateId(),
      name: 'Coffee Table Premium',
      description: 'Elegant teak wood coffee table',
      price: 32000,
      categoryId: categories[0].id,
      subcategoryId: subcategories[1].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg']),
      inStock: true,
      stock: 20,
      featured: true,
      isDeal: false
    },
    {
      id: generateId(),
      name: 'Queen Size Bed Deluxe',
      description: 'Luxury queen size bed with headboard',
      price: 105000,
      categoryId: categories[1].id,
      subcategoryId: subcategories[4].id,
      imageUrl: '/images/bed.jpg',
      images: JSON.stringify(['/images/bed.jpg']),
      inStock: true,
      stock: 14,
      featured: false,
      isDeal: false
    },
    {
      id: generateId(),
      name: 'Wooden Wardrobe 3-Door',
      description: '3-door wardrobe with mirror',
      price: 85000,
      categoryId: categories[1].id,
      subcategoryId: subcategories[5].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg']),
      inStock: true,
      stock: 10,
      featured: false,
      isDeal: true,
      dealPrice: 78000
    },
    {
      id: generateId(),
      name: 'Bookshelf 5-Tier',
      description: 'Tall bookshelf with 5 shelves',
      price: 28000,
      categoryId: categories[3].id,
      subcategoryId: subcategories[12].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg']),
      inStock: true,
      stock: 22,
      featured: false,
      isDeal: false
    },
    {
      id: generateId(),
      name: 'Patio Dining Set',
      description: 'Outdoor dining set for 6',
      price: 65000,
      categoryId: categories[4].id,
      subcategoryId: subcategories[13].id,
      imageUrl: '/images/chair-set.jpg',
      images: JSON.stringify(['/images/chair-set.jpg']),
      inStock: true,
      stock: 8,
      featured: false,
      isDeal: false
    },
    {
      id: generateId(),
      name: 'Garden Bench Classic',
      description: 'Outdoor wooden bench',
      price: 18000,
      categoryId: categories[4].id,
      subcategoryId: subcategories[14].id,
      imageUrl: '/images/chair-set.jpg',
      images: JSON.stringify(['/images/chair-set.jpg']),
      inStock: true,
      stock: 15,
      featured: false,
      isDeal: true,
      dealPrice: 15000
    },
    {
      id: generateId(),
      name: 'TV Unit Modern',
      description: 'Contemporary TV unit with storage',
      price: 42000,
      categoryId: categories[0].id,
      subcategoryId: subcategories[2].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg']),
      inStock: true,
      stock: 12,
      featured: true,
      isDeal: false
    },
    {
      id: generateId(),
      name: 'Buffet Cabinet',
      description: 'Dining room buffet with glass doors',
      price: 58000,
      categoryId: categories[2].id,
      subcategoryId: subcategories[9].id,
      imageUrl: '/images/table-set.jpg',
      images: JSON.stringify(['/images/table-set.jpg']),
      inStock: true,
      stock: 10,
      featured: false,
      isDeal: false
    }
  ];

  console.log('Inserting products...');
  for (const product of products) {
    await query(
      `INSERT INTO products (id, name, description, price, original_price, category_id, subcategory_id,
        image_url, images, in_stock, stock, featured, is_deal, deal_price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.id,
        product.name,
        product.description,
        product.price,
        product.originalPrice || null,
        product.categoryId,
        product.subcategoryId,
        product.imageUrl,
        product.images,
        product.inStock,
        product.stock,
        product.featured,
        product.isDeal,
        product.dealPrice || null
      ]
    );
  }

  console.log(`✅ Database seeded successfully!`);
  console.log(`   - ${categories.length} categories`);
  console.log(`   - ${subcategories.length} subcategories`);
  console.log(`   - ${products.length} products`);
}
