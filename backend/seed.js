import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';

const sampleUsers = [
  {
    name: 'Admin Manager',
    email: 'admin@store.example',
    password: 'Admin@12345',
    role: 'admin',
  },
  {
    name: 'Maya Lin',
    email: 'customer@store.example',
    password: 'Customer@12345',
    role: 'user',
  },
];

const sampleProducts = [
  {
    title: 'Studio Wireless Headphones',
    description:
      'Active noise-cancelling over-ear headphones tuned for warm, balanced sound. Features plush memory-foam cushions, multipoint Bluetooth 5.3, and up to 40 hours of playback.',
    price: 189.0,
    category: 'Electronics',
    imageUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    countInStock: 24,
    rating: 4.8,
    numReviews: 128,
  },
  {
    title: 'Mechanical Tactile Keyboard',
    description:
      'Compact 75% anodized aluminum mechanical keyboard with hot-swappable tactile switches, PBT keycaps, and USB-C / wireless dual connectivity.',
    price: 145.0,
    category: 'Electronics',
    imageUrl:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    countInStock: 16,
    rating: 4.7,
    numReviews: 84,
  },
  {
    title: 'Heavyweight Organic Cotton Tee',
    description:
      'Relaxed-fit crew neck crafted from 260gsm GOTS-certified organic cotton. Pre-shrunk and garment-dyed for lasting softness and structure.',
    price: 42.0,
    category: 'Apparel',
    imageUrl:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    countInStock: 48,
    rating: 4.6,
    numReviews: 215,
  },
  {
    title: 'Merino Knit Overshirt',
    description:
      'Transitional mid-layer woven from breathable extrafine merino wool. Detailed with corozo nut buttons and dual chest patch pockets.',
    price: 128.0,
    category: 'Apparel',
    imageUrl:
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
    countInStock: 12,
    rating: 4.9,
    numReviews: 53,
  },
  {
    title: 'Stoneware Pour-Over Kettle',
    description:
      'Precision gooseneck kettle finished in matte mineral enamel with a solid walnut handle. Compatible with electric, gas, and induction cooktops.',
    price: 78.0,
    category: 'Home & Living',
    imageUrl:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
    countInStock: 19,
    rating: 4.7,
    numReviews: 91,
  },
  {
    title: 'Architectural Desk Lamp',
    description:
      'Adjustable powder-coated steel table lamp emitting a soft, glare-free 2700K warm glow. Weighted base with brass rotary dimmer dial.',
    price: 94.0,
    category: 'Home & Living',
    imageUrl:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    countInStock: 14,
    rating: 4.5,
    numReviews: 47,
  },
  {
    title: 'Full-Grain Leather Tote',
    description:
      'Everyday carry tote handmade from vegetable-tanned leather that develops a rich patina over time. Fits laptops up to 16 inches with interior zip pocket.',
    price: 165.0,
    category: 'Accessories',
    imageUrl:
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
    countInStock: 9,
    rating: 4.8,
    numReviews: 72,
  },
  {
    title: 'Minimalist Chronograph Watch',
    description:
      'Brushed 40mm stainless steel timepiece powered by Japanese quartz movement. Sapphire crystal glass paired with a quick-release Italian leather strap.',
    price: 215.0,
    category: 'Accessories',
    imageUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    countInStock: 11,
    rating: 4.9,
    numReviews: 64,
  },
];

const seedDatabase = async () => {
  const shouldReset = process.argv.includes('--reset');

  try {
    await connectDB();

    if (shouldReset) {
      await Promise.all([Order.deleteMany({}), Product.deleteMany({}), User.deleteMany({})]);
      console.log('Cleared existing users, products, and orders.');
    }

    for (const userData of sampleUsers) {
      const existing = await User.findOne({ email: userData.email });
      if (!existing) {
        await User.create(userData);
        console.log(`Seeded user: ${userData.email} (${userData.role})`);
      } else {
        console.log(`Skipped existing user: ${userData.email}`);
      }
    }

    let createdCount = 0;
    for (const productData of sampleProducts) {
      const existing = await Product.findOne({ title: productData.title });
      if (!existing) {
        await Product.create(productData);
        createdCount += 1;
      }
    }

    console.log(`Seed complete. Added ${createdCount} new product(s) (${sampleProducts.length} total catalog items defined).`);
    console.log('\nSample credentials:');
    console.log('  Admin:    admin@store.example / Admin@12345');
    console.log('  Customer: customer@store.example / Customer@12345');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
