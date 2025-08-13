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
  { name: 'Sports' }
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
        image: '/uploads/sample.jpg',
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
        image: '/uploads/sample.jpg',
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
        image: '/uploads/sample.jpg',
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
        image: '/uploads/sample.jpg',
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
        image: '/uploads/sample.jpg',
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
        image: '/uploads/sample.jpg',
        brand: 'Scribner',
        quantity: 50,
        category: createdCategories[2]._id, // Books
        description: 'Classic American literature',
        rating: 4.4,
        numReviews: 45,
        price: 12.99,
        countInStock: 50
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
