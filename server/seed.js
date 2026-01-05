require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('./src/models');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const createAdminUser = async () => {
  try {
    await connectDB();

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists:');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Name: ${existingAdmin.name}`);
      console.log('\n   To create a new admin, delete the existing one first.');
      process.exit(0);
    }

    // Create admin user (Admin users are ONLY created manually)
    const adminData = {
      name: 'مدير النظام',
      email: 'admin@gazelle.com',
      password: 'Admin@123456',
      role: 'admin',
      isActive: true,
    };

    console.log('\n⚠️  ملاحظة: المديرين يتم إنشاؤهم يدوياً فقط في قاعدة البيانات');

    const admin = await User.create(adminData);

    console.log('\n✅ Admin user created successfully!\n');
    console.log('═══════════════════════════════════════');
    console.log('📧 Email:', adminData.email);
    console.log('🔑 Password:', adminData.password);
    console.log('👤 Name:', admin.name);
    console.log('⚡ Role:', admin.role);
    console.log('═══════════════════════════════════════\n');
    console.log('⚠️  IMPORTANT: Change the password after first login!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    process.exit(1);
  }
};

// Also create some sample data
const createSampleData = async () => {
  try {
    await connectDB();

    const { Category, Collection, Product, Customer } = require('./src/models');

    console.log('🌱 Seeding sample data...\n');

    // Create categories
    const categories = await Category.insertMany([
      { name: 'فساتين', description: 'فساتين عصرية وأنيقة' },
      { name: 'بلوزات', description: 'بلوزات وتيشيرتات' },
      { name: 'بناطيل', description: 'بناطيل جينز وكاجوال' },
      { name: 'تنانير', description: 'تنانير بتصاميم متنوعة' },
      { name: 'إكسسوارات', description: 'حقائب وأحذية وإكسسوارات' },
    ]);
    console.log('✅ Created 5 categories');

    // Create collections
    const collections = await Collection.insertMany([
      {
        name: 'مجموعة الشتاء 2026',
        season: 'winter',
        year: 2026,
        isFeatured: true,
      },
      {
        name: 'مجموعة الربيع 2026',
        season: 'spring',
        year: 2026,
        isFeatured: true,
      },
      {
        name: 'المجموعة الكلاسيكية',
        season: 'all-season',
      },
    ]);
    console.log('✅ Created 3 collections');

    // Create sample products
    const products = await Product.insertMany([
      {
        title: 'فستان سهرة أنيق',
        description: 'فستان سهرة طويل بتصميم عصري وقماش فاخر',
        price: 299.99,
        discountPrice: 249.99,
        category: categories[0]._id,
        collection: collections[0]._id,
        stockQuantity: 25,
        sizes: [
          { size: 'S', stock: 5 },
          { size: 'M', stock: 10 },
          { size: 'L', stock: 10 },
        ],
        colors: [
          { name: 'أسود', hexCode: '#000000', stock: 15 },
          { name: 'أحمر', hexCode: '#FF0000', stock: 10 },
        ],
        isActive: true,
        isFeatured: true,
        tags: ['فستان', 'سهرة', 'أنيق'],
      },
      {
        title: 'بلوزة كاجوال',
        description: 'بلوزة قطنية مريحة ومناسبة للاستخدام اليومي',
        price: 79.99,
        category: categories[1]._id,
        stockQuantity: 50,
        sizes: [
          { size: 'S', stock: 15 },
          { size: 'M', stock: 20 },
          { size: 'L', stock: 15 },
        ],
        colors: [
          { name: 'أبيض', hexCode: '#FFFFFF', stock: 25 },
          { name: 'أزرق', hexCode: '#0000FF', stock: 25 },
        ],
        isActive: true,
        isNewArrival: true,
        tags: ['بلوزة', 'كاجوال'],
      },
      {
        title: 'بنطلون جينز',
        description: 'بنطلون جينز عالي الجودة بقصة مريحة',
        price: 149.99,
        discountPrice: 119.99,
        category: categories[2]._id,
        collection: collections[2]._id,
        stockQuantity: 5, // Low stock
        lowStockThreshold: 10,
        sizes: [
          { size: 'M', stock: 2 },
          { size: 'L', stock: 3 },
        ],
        colors: [
          { name: 'أزرق', hexCode: '#1E3A8A', stock: 5 },
        ],
        isActive: true,
        tags: ['جينز', 'بنطلون'],
      },
    ]);
    console.log('✅ Created 3 sample products');

    // Create sample customers
    const customers = await Customer.insertMany([
      {
        firstName: 'سارة',
        lastName: 'أحمد',
        email: 'sara.ahmed@example.com',
        phone: '+966501234567',
        totalOrders: 5,
        totalSpent: 1250.50,
        addresses: [
          {
            label: 'المنزل',
            fullName: 'سارة أحمد',
            phone: '+966501234567',
            addressLine1: 'شارع الملك فهد',
            city: 'الرياض',
            state: 'الرياض',
            postalCode: '12345',
            country: 'السعودية',
            isDefault: true,
          },
        ],
      },
      {
        firstName: 'فاطمة',
        lastName: 'محمد',
        email: 'fatima.m@example.com',
        phone: '+966509876543',
        totalOrders: 3,
        totalSpent: 850.00,
      },
    ]);
    console.log('✅ Created 2 sample customers');

    console.log('\n✨ Sample data seeded successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error.message);
    process.exit(1);
  }
};

// Run based on command argument
const command = process.argv[2];

if (command === 'admin') {
  createAdminUser();
} else if (command === 'data') {
  createSampleData();
} else {
  console.log('Usage:');
  console.log('  npm run seed:admin  - Create admin user');
  console.log('  npm run seed:data   - Create sample data');
  process.exit(0);
}
