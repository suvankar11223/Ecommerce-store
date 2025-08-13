#!/usr/bin/env node

console.log('🔍 MERN E-Commerce Troubleshooting Script');
console.log('==========================================\n');

// Check Node.js version
console.log('1. Checking Node.js version...');
console.log('Node.js version:', process.version);

// Check if required files exist
import fs from 'fs';
import path from 'path';

const checkFile = (filePath, description) => {
  const exists = fs.existsSync(filePath);
  console.log(`${exists ? '✅' : '❌'} ${description}: ${filePath}`);
  return exists;
};

console.log('\n2. Checking required files...');
checkFile('./package.json', 'Main package.json');
checkFile('./frontend/package.json', 'Frontend package.json');
checkFile('./frontend/vite.config.js', 'Vite config');
checkFile('./backend/.env', 'Backend environment file');
checkFile('./backend/index.js', 'Backend main file');

// Check environment variables
console.log('\n3. Checking environment variables...');
import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });

const envVars = [
  'PORT',
  'MONGO_URI', 
  'JWT_SECRET',
  'NODE_ENV',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET'
];

envVars.forEach(varName => {
  const value = process.env[varName];
  console.log(`${value ? '✅' : '❌'} ${varName}: ${value ? 'Set' : 'Not set'}`);
});

// Check if processes are running
console.log('\n4. Checking if processes might be running...');
import { exec } from 'child_process';

exec('netstat -ano | findstr :5001', (error, stdout, stderr) => {
  if (stdout) {
    console.log('✅ Port 5001 appears to be in use (Backend might be running)');
  } else {
    console.log('❌ Port 5001 is not in use (Backend not running)');
  }
});

exec('netstat -ano | findstr :5174', (error, stdout, stderr) => {
  if (stdout) {
    console.log('✅ Port 5174 appears to be in use (Frontend might be running)');
  } else {
    console.log('❌ Port 5174 is not in use (Frontend not running)');
  }
});

console.log('\n5. Quick Setup Instructions:');
console.log('=====================================');
console.log('To start the application:');
console.log('1. Make sure MongoDB is running');
console.log('2. Open terminal and run: npm run dev');
console.log('3. Or run backend and frontend separately:');
console.log('   - Backend: npm run backend');
console.log('   - Frontend: npm run frontend');
console.log('\nTo fix authentication issues:');
console.log('1. Make sure you are logged in');
console.log('2. Check browser developer tools for any errors');
console.log('3. Clear browser localStorage if needed');
console.log('4. Ensure backend is running on port 5001');

console.log('\n6. Common Issues and Solutions:');
console.log('=====================================');
console.log('❓ 401 Unauthorized Error:');
console.log('   - User not logged in or token expired');
console.log('   - Backend authentication middleware issue');
console.log('   - JWT_SECRET not matching between login and verification');

console.log('\n❓ Token Failed Error:');
console.log('   - Check if JWT_SECRET is set in backend/.env');
console.log('   - Ensure token is being sent in Authorization header');
console.log('   - Clear browser storage and log in again');

console.log('\n❓ Network Errors:');
console.log('   - Backend not running (should be on port 5001)');
console.log('   - Frontend proxy configuration issue');
console.log('   - CORS configuration problem');

console.log('\n✨ The authentication system has been updated to handle both');
console.log('   cookie-based and header-based authentication methods.');
