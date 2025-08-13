import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcryptjs from 'bcryptjs';
import User from './models/userModel.js';
import Category from './models/categoryModel.js';
import Product from './models/productModel.js';
import connectDB from './config/db.js';

dotenv.config();

// Connect to database
connectDB();

// Sample data
const users = [
  {
    username: 'Admin User',
    email: 'admin@example.com',
    password: bcryptjs.hashSync('123456', 10),
    isAdmin: true
  },
  {
    username: 'John Doe',
    email: 'john@example.com',
    password: bcryptjs.hashSync('123456', 10),
    isAdmin: false
  },
  {
    username: 'Jane Smith',
    email: 'jane@example.com',
    password: bcryptjs.hashSync('123456', 10),
    isAdmin: false
  }
];

const categories = [
  { name: 'Electronics' },
  { name: 'Clothing' },
  { name: 'Books' },
  { name: 'Home & Garden' },
  { name: 'Sports' },
  { name: 'Beauty' },
  { name: 'Toys' },
  { name: 'Automotive' }
];

// Function to seed data
const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    
    console.log('Data cleared!');
    
    // Insert users
    const createdUsers = await User.insertMany(users);
    console.log('Users seeded!');
    
    // Insert categories
    const createdCategories = await Category.insertMany(categories);
    console.log('Categories seeded!');
    
    // Get admin user and first category for products
    const adminUser = createdUsers.find(user => user.isAdmin);
    
    // Create sample products
    const products = [
      {
        name: 'iPhone 15 Pro',
        image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Apple',
        quantity: 10,
        category: createdCategories[0]._id, // Electronics
        description: 'Latest iPhone with advanced features',
        rating: 4.5,
        numReviews: 12,
        price: 999.99,
        countInStock: 10
      },
      {
        name: 'Samsung Galaxy S24',
        image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Samsung',
        quantity: 15,
        category: createdCategories[0]._id, // Electronics
        description: 'Powerful Android smartphone',
        rating: 4.3,
        numReviews: 8,
        price: 799.99,
        countInStock: 15
      },
      {
        name: 'MacBook Pro M3',
        image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Apple',
        quantity: 5,
        category: createdCategories[0]._id, // Electronics
        description: 'High-performance laptop for professionals',
        rating: 4.8,
        numReviews: 15,
        price: 1999.99,
        countInStock: 5
      },
      {
        name: 'Nike Air Max 270',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Nike',
        quantity: 20,
        category: createdCategories[4]._id, // Sports
        description: 'Comfortable running shoes',
        rating: 4.2,
        numReviews: 25,
        price: 149.99,
        countInStock: 20
      },
      {
        name: 'Levi\'s 501 Jeans',
        image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Levi\'s',
        quantity: 30,
        category: createdCategories[1]._id, // Clothing
        description: 'Classic straight-fit jeans',
        rating: 4.1,
        numReviews: 18,
        price: 79.99,
        countInStock: 30
      },
      {
        name: 'The Great Gatsby',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Scribner',
        quantity: 50,
        category: createdCategories[2]._id, // Books
        description: 'Classic American literature',
        rating: 4.4,
        numReviews: 45,
        price: 12.99,
        countInStock: 50
      },
      {
        name: 'Sony WH-1000XM4 Headphones',
        image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Sony',
        quantity: 25,
        category: createdCategories[0]._id, // Electronics
        description: 'Industry-leading noise canceling headphones',
        rating: 4.7,
        numReviews: 35,
        price: 349.99,
        countInStock: 25
      },
      {
        name: 'Adidas Ultraboost 22',
        image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Adidas',
        quantity: 18,
        category: createdCategories[4]._id, // Sports
        description: 'Premium running shoes with boost technology',
        rating: 4.4,
        numReviews: 22,
        price: 189.99,
        countInStock: 18
      },
      {
        name: 'Ceramic Plant Pot Set',
        image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'HomeDecor',
        quantity: 40,
        category: createdCategories[3]._id, // Home & Garden
        description: 'Beautiful ceramic plant pots for indoor gardening',
        rating: 4.0,
        numReviews: 15,
        price: 45.99,
        countInStock: 40
      },
      // Additional Electronics
      {
        name: 'iPad Air 5th Gen',
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2336&q=80',
        brand: 'Apple',
        quantity: 12,
        category: createdCategories[0]._id,
        description: 'Powerful tablet with M1 chip for productivity and creativity',
        rating: 4.6,
        numReviews: 28,
        price: 599.99,
        countInStock: 12
      },
      {
        name: 'Dell XPS 13 Laptop',
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2371&q=80',
        brand: 'Dell',
        quantity: 8,
        category: createdCategories[0]._id,
        description: 'Compact and powerful ultrabook with stunning display',
        rating: 4.4,
        numReviews: 19,
        price: 1299.99,
        countInStock: 8
      },
      {
        name: 'Nintendo Switch OLED',
        image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2370&q=80',
        brand: 'Nintendo',
        quantity: 15,
        category: createdCategories[0]._id,
        description: 'Enhanced gaming console with vibrant OLED screen',
        rating: 4.7,
        numReviews: 42,
        price: 349.99,
        countInStock: 15
      },
      {
        name: 'AirPods Pro 2nd Gen',
        image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2370&q=80',
        brand: 'Apple',
        quantity: 25,
        category: createdCategories[0]._id,
        description: 'Premium wireless earbuds with active noise cancellation',
        rating: 4.5,
        numReviews: 67,
        price: 249.99,
        countInStock: 25
      },
      // Clothing Items
      {
        name: 'Nike Dri-FIT T-Shirt',
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2360&q=80',
        brand: 'Nike',
        quantity: 50,
        category: createdCategories[1]._id,
        description: 'Moisture-wicking athletic t-shirt for active lifestyle',
        rating: 4.2,
        numReviews: 34,
        price: 29.99,
        countInStock: 50
      },
      {
        name: 'Adidas Hoodie',
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2342&q=80',
        brand: 'Adidas',
        quantity: 30,
        category: createdCategories[1]._id,
        description: 'Comfortable cotton blend hoodie with classic three stripes',
        rating: 4.3,
        numReviews: 21,
        price: 65.99,
        countInStock: 30
      },
      {
        name: 'Ray-Ban Aviator Sunglasses',
        image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2400&q=80',
        brand: 'Ray-Ban',
        quantity: 20,
        category: createdCategories[1]._id,
        description: 'Classic aviator sunglasses with UV protection',
        rating: 4.6,
        numReviews: 45,
        price: 165.99,
        countInStock: 20
      },
      // Books
      {
        name: 'To Kill a Mockingbird',
        image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2400&q=80',
        brand: 'Harper Lee',
        quantity: 35,
        category: createdCategories[2]._id,
        description: 'Timeless classic about justice and morality in the American South',
        rating: 4.8,
        numReviews: 89,
        price: 14.99,
        countInStock: 35
      },
      {
        name: '1984 by George Orwell',
        image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2400&q=80',
        brand: 'George Orwell',
        quantity: 45,
        category: createdCategories[2]._id,
        description: 'Dystopian social science fiction novel about totalitarianism',
        rating: 4.7,
        numReviews: 76,
        price: 13.99,
        countInStock: 45
      },
      // Home & Garden
      {
        name: 'Instant Pot Duo 7-in-1',
        image: 'https://picsum.photos/400/400?random=291',
        brand: 'Instant Pot',
        quantity: 18,
        category: createdCategories[3]._id,
        description: 'Multi-functional pressure cooker for fast, healthy meals',
        rating: 4.5,
        numReviews: 156,
        price: 99.99,
        countInStock: 18
      },
      {
        name: 'Dyson V8 Cordless Vacuum',
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80',
        brand: 'Dyson',
        quantity: 10,
        category: createdCategories[3]._id,
        description: 'Powerful cordless vacuum with versatile attachments',
        rating: 4.4,
        numReviews: 92,
        price: 449.99,
        countInStock: 10
      },
      // Sports
      {
        name: 'Yeti Rambler Water Bottle',
        image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2387&q=80',
        brand: 'Yeti',
        quantity: 35,
        category: createdCategories[4]._id,
        description: 'Insulated stainless steel water bottle keeps drinks cold/hot',
        rating: 4.6,
        numReviews: 124,
        price: 39.99,
        countInStock: 35
      },
      {
        name: 'Yoga Mat Premium',
        image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2420&q=80',
        brand: 'Liforme',
        quantity: 25,
        category: createdCategories[4]._id,
        description: 'Non-slip yoga mat with alignment guides',
        rating: 4.5,
        numReviews: 67,
        price: 89.99,
        countInStock: 25
      },
      // Beauty
      {
        name: 'Fenty Beauty Foundation',
        image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2380&q=80',
        brand: 'Fenty Beauty',
        quantity: 40,
        category: createdCategories[5]._id,
        description: 'Full-coverage foundation with 40+ shade range',
        rating: 4.7,
        numReviews: 203,
        price: 36.99,
        countInStock: 40
      },
      {
        name: 'The Ordinary Niacinamide Serum',
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2387&q=80',
        brand: 'The Ordinary',
        quantity: 60,
        category: createdCategories[5]._id,
        description: 'Concentrated serum to reduce appearance of blemishes',
        rating: 4.3,
        numReviews: 145,
        price: 7.99,
        countInStock: 60
      },
      // Toys
      {
        name: 'LEGO Architecture Set',
        image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80',
        brand: 'LEGO',
        quantity: 15,
        category: createdCategories[6]._id,
        description: 'Build iconic landmarks with this detailed architecture set',
        rating: 4.8,
        numReviews: 78,
        price: 79.99,
        countInStock: 15
      },
      {
        name: 'Rubik\'s Cube 3x3',
        image: 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Rubik\'s',
        quantity: 30,
        category: createdCategories[6]._id,
        description: 'Classic 3x3 puzzle cube for all ages',
        rating: 4.2,
        numReviews: 89,
        price: 12.99,
        countInStock: 30
      },
      // Automotive
      {
        name: 'Car Phone Holder',
        image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80',
        brand: 'iOttie',
        quantity: 25,
        category: createdCategories[7]._id,
        description: 'Secure dashboard mount for smartphones',
        rating: 4.4,
        numReviews: 167,
        price: 24.99,
        countInStock: 25
      },
      {
        name: 'Car Emergency Kit',
        image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2340&q=80',
        brand: 'AAA',
        quantity: 12,
        category: createdCategories[7]._id,
        description: 'Complete roadside emergency kit with essential tools',
        rating: 4.5,
        numReviews: 234,
        price: 89.99,
        countInStock: 12
      },
      // Additional products
      {
        name: 'Google Pixel 8 Pro',
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Google',
        quantity: 12,
        category: createdCategories[0]._id,
        description: 'Flagship Android smartphone powered by Tensor G3',
        rating: 4.6,
        numReviews: 30,
        price: 999.99,
        countInStock: 12
      },
      {
        name: 'Sony PlayStation 5',
        image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Sony',
        quantity: 10,
        category: createdCategories[0]._id,
        description: 'Next-gen gaming console with ultra-fast SSD and 4K gaming',
        rating: 4.8,
        numReviews: 120,
        price: 499.99,
        countInStock: 10
      },
      {
        name: 'JBL Flip 6 Speaker',
        image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'JBL',
        quantity: 25,
        category: createdCategories[0]._id,
        description: 'Portable waterproof Bluetooth speaker with punchy bass',
        rating: 4.5,
        numReviews: 85,
        price: 129.99,
        countInStock: 25
      },
      {
        name: 'Puma Running Shorts',
        image: 'https://picsum.photos/400/400?random=452',
        brand: 'Puma',
        quantity: 40,
        category: createdCategories[1]._id,
        description: 'Lightweight breathable running shorts for everyday training',
        rating: 4.3,
        numReviews: 22,
        price: 24.99,
        countInStock: 40
      },
      {
        name: 'The Hobbit',
        image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'J. R. R. Tolkien',
        quantity: 60,
        category: createdCategories[2]._id,
        description: 'Fantasy classic that precedes The Lord of the Rings',
        rating: 4.9,
        numReviews: 300,
        price: 10.99,
        countInStock: 60
      },
      {
        name: 'Ninja Air Fryer Max XL',
        image: 'https://picsum.photos/400/400?random=476',
        brand: 'Ninja',
        quantity: 15,
        category: createdCategories[3]._id,
        description: 'Large-capacity air fryer for quick and crispy meals',
        rating: 4.6,
        numReviews: 210,
        price: 149.99,
        countInStock: 15
      },
      {
        name: 'Wilson Evolution Basketball',
        image: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Wilson',
        quantity: 35,
        category: createdCategories[4]._id,
        description: 'Indoor game basketball with exceptional grip and feel',
        rating: 4.7,
        numReviews: 140,
        price: 59.99,
        countInStock: 35
      },
      {
        name: 'Dyson Airwrap Complete',
        image: 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Dyson',
        quantity: 12,
        category: createdCategories[5]._id,
        description: 'Multi-styler for curling, smoothing, and volumizing hair',
        rating: 4.6,
        numReviews: 88,
        price: 599.99,
        countInStock: 12
      },
      {
        name: 'Nerf Elite Disruptor',
        image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Nerf',
        quantity: 50,
        category: createdCategories[6]._id,
        description: 'Six-dart rotating drum blaster with quick-draw action',
        rating: 4.4,
        numReviews: 77,
        price: 19.99,
        countInStock: 50
      },
      {
        name: 'Garmin Dash Cam Mini 2',
        image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        brand: 'Garmin',
        quantity: 20,
        category: createdCategories[7]._id,
        description: 'Compact 1080p dash cam with voice control and wide view',
        rating: 4.5,
        numReviews: 65,
        price: 129.99,
        countInStock: 20
      },
      // Additional Electronics - Different Brands
      {
        name: 'Microsoft Surface Pro 9',
        image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Microsoft',
        quantity: 8,
        category: createdCategories[0]._id,
        description: '2-in-1 laptop tablet with Intel Core processors and vibrant PixelSense display',
        rating: 4.4,
        numReviews: 55,
        price: 1299.99,
        countInStock: 8
      },
      {
        name: 'HP Spectre x360',
        image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'HP',
        quantity: 10,
        category: createdCategories[0]._id,
        description: 'Premium convertible laptop with gem-cut design and long battery life',
        rating: 4.3,
        numReviews: 42,
        price: 1099.99,
        countInStock: 10
      },
      {
        name: 'Bose QuietComfort 45',
        image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Bose',
        quantity: 22,
        category: createdCategories[0]._id,
        description: 'World-class noise cancelling wireless headphones with superior comfort',
        rating: 4.7,
        numReviews: 98,
        price: 329.99,
        countInStock: 22
      },
      {
        name: 'OnePlus 11 5G',
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'OnePlus',
        quantity: 18,
        category: createdCategories[0]._id,
        description: 'Fast and smooth flagship smartphone with Snapdragon 8 Gen 2',
        rating: 4.5,
        numReviews: 73,
        price: 699.99,
        countInStock: 18
      },
      {
        name: 'Xiaomi Mi 13 Ultra',
        image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Xiaomi',
        quantity: 15,
        category: createdCategories[0]._id,
        description: 'Camera-focused flagship with Leica partnership and premium build',
        rating: 4.6,
        numReviews: 47,
        price: 799.99,
        countInStock: 15
      },
      {
        name: 'Lenovo ThinkPad X1 Carbon',
        image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Lenovo',
        quantity: 12,
        category: createdCategories[0]._id,
        description: 'Ultra-light business laptop with legendary ThinkPad durability',
        rating: 4.5,
        numReviews: 89,
        price: 1599.99,
        countInStock: 12
      },
      // Clothing - Different Brands
      {
        name: 'Under Armour HeatGear Shirt',
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Under Armour',
        quantity: 35,
        category: createdCategories[1]._id,
        description: 'Moisture-wicking athletic shirt with HeatGear technology',
        rating: 4.4,
        numReviews: 78,
        price: 34.99,
        countInStock: 35
      },
      {
        name: 'Champion Reverse Weave Hoodie',
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Champion',
        quantity: 28,
        category: createdCategories[1]._id,
        description: 'Classic heavyweight hoodie with iconic Champion logo',
        rating: 4.5,
        numReviews: 112,
        price: 69.99,
        countInStock: 28
      },
      {
        name: 'Uniqlo Heattech Ultra Warm Crew Neck T-Shirt',
        image: 'https://picsum.photos/400/400?random=634',
        brand: 'Uniqlo',
        quantity: 45,
        category: createdCategories[1]._id,
        description: 'Innovative thermal wear that retains body heat effectively',
        rating: 4.3,
        numReviews: 134,
        price: 19.99,
        countInStock: 45
      },
      {
        name: 'Patagonia Better Sweater Fleece Jacket',
        image: 'https://picsum.photos/400/400?random=646',
        brand: 'Patagonia',
        quantity: 20,
        category: createdCategories[1]._id,
        description: 'Sustainable fleece jacket made from recycled materials',
        rating: 4.7,
        numReviews: 189,
        price: 99.99,
        countInStock: 20
      },
      {
        name: 'H&M Conscious Cotton T-Shirt',
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'H&M',
        quantity: 60,
        category: createdCategories[1]._id,
        description: 'Basic cotton t-shirt from sustainable Conscious collection',
        rating: 4.0,
        numReviews: 245,
        price: 9.99,
        countInStock: 60
      },
      // Books - Different Publishers/Authors
      {
        name: 'Sapiens: A Brief History of Humankind',
        image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Yuval Noah Harari',
        quantity: 40,
        category: createdCategories[2]._id,
        description: 'Fascinating exploration of human history and evolution',
        rating: 4.8,
        numReviews: 456,
        price: 16.99,
        countInStock: 40
      },
      {
        name: 'Atomic Habits',
        image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'James Clear',
        quantity: 50,
        category: createdCategories[2]._id,
        description: 'Practical guide to building good habits and breaking bad ones',
        rating: 4.9,
        numReviews: 789,
        price: 18.99,
        countInStock: 50
      },
      {
        name: 'The Psychology of Money',
        image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Morgan Housel',
        quantity: 35,
        category: createdCategories[2]._id,
        description: 'Timeless lessons on wealth, greed, and happiness',
        rating: 4.7,
        numReviews: 312,
        price: 15.99,
        countInStock: 35
      },
      {
        name: 'Educated: A Memoir',
        image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Tara Westover',
        quantity: 30,
        category: createdCategories[2]._id,
        description: 'Powerful memoir about education, family, and the struggle for self-invention',
        rating: 4.8,
        numReviews: 567,
        price: 17.99,
        countInStock: 30
      },
      // Home & Garden - Different Brands
      {
        name: 'KitchenAid Stand Mixer',
        image: 'https://picsum.photos/400/400?random=720',
        brand: 'KitchenAid',
        quantity: 12,
        category: createdCategories[3]._id,
        description: 'Iconic stand mixer perfect for baking and cooking enthusiasts',
        rating: 4.9,
        numReviews: 1234,
        price: 349.99,
        countInStock: 12
      },
      {
        name: 'Vitamix Professional Series 750',
        image: 'https://picsum.photos/400/400?random=732',
        brand: 'Vitamix',
        quantity: 8,
        category: createdCategories[3]._id,
        description: 'High-performance blender for smoothies, soups, and more',
        rating: 4.8,
        numReviews: 890,
        price: 529.99,
        countInStock: 8
      },
      {
        name: 'Philips Hue Smart Bulb Starter Kit',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Philips',
        quantity: 25,
        category: createdCategories[3]._id,
        description: 'Smart LED bulbs with millions of colors and voice control',
        rating: 4.6,
        numReviews: 345,
        price: 199.99,
        countInStock: 25
      },
      {
        name: 'Shark Navigator Professional',
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Shark',
        quantity: 15,
        category: createdCategories[3]._id,
        description: 'Upright vacuum with lift-away feature and HEPA filter',
        rating: 4.4,
        numReviews: 678,
        price: 179.99,
        countInStock: 15
      },
      // Sports - Different Brands
      {
        name: 'New Balance Fresh Foam X 1080v12',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'New Balance',
        quantity: 30,
        category: createdCategories[4]._id,
        description: 'Premium running shoes with plush Fresh Foam X midsole',
        rating: 4.5,
        numReviews: 156,
        price: 149.99,
        countInStock: 30
      },
      {
        name: 'RTIC Tumbler 30 oz',
        image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'RTIC',
        quantity: 40,
        category: createdCategories[4]._id,
        description: 'Double-wall vacuum insulated tumbler keeps drinks cold for 24+ hours',
        rating: 4.7,
        numReviews: 289,
        price: 19.99,
        countInStock: 40
      },
      {
        name: 'Spalding NBA Official Basketball',
        image: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Spalding',
        quantity: 25,
        category: createdCategories[4]._id,
        description: 'Official NBA game basketball with superior grip and feel',
        rating: 4.8,
        numReviews: 234,
        price: 49.99,
        countInStock: 25
      },
      {
        name: 'Hydro Flask Standard Mouth 21 oz',
        image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Hydro Flask',
        quantity: 35,
        category: createdCategories[4]._id,
        description: 'TempShield insulation keeps beverages cold up to 24 hours or hot up to 12',
        rating: 4.6,
        numReviews: 567,
        price: 34.99,
        countInStock: 35
      },
      // Beauty - Different Brands
      {
        name: 'Charlotte Tilbury Magic Cream',
        image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Charlotte Tilbury',
        quantity: 20,
        category: createdCategories[5]._id,
        description: 'Luxury moisturizer with hyaluronic acid and peptides',
        rating: 4.7,
        numReviews: 345,
        price: 100.99,
        countInStock: 20
      },
      {
        name: 'Drunk Elephant C-Firma Day Serum',
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'Drunk Elephant',
        quantity: 25,
        category: createdCategories[5]._id,
        description: 'Potent vitamin C serum for firmer, brighter skin',
        rating: 4.5,
        numReviews: 234,
        price: 80.99,
        countInStock: 25
      },
      {
        name: 'CeraVe Foaming Facial Cleanser',
        image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80',
        brand: 'CeraVe',
        quantity: 50,
        category: createdCategories[5]._id,
        description: 'Gentle foaming cleanser with ceramides for normal to oily skin',
        rating: 4.4,
        numReviews: 789,
        price: 11.99,
        countInStock: 50
      },
      {
        name: 'Glossier Boy Brow',
        image: 'https://picsum.photos/400/400?random=854',
        brand: 'Glossier',
        quantity: 45,
        category: createdCategories[5]._id,
        description: 'Grooming pomade and tinted gel for fuller-looking brows',
        rating: 4.3,
        numReviews: 456,
        price: 18.99,
        countInStock: 45
      }
    ];
    
    await Product.insertMany(products);
    console.log('Products seeded!');
    
    console.log('All data seeded successfully!');
    console.log('Admin User Credentials:');
    console.log('Email: admin@example.com');
    console.log('Password: 123456');
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

seedData();
