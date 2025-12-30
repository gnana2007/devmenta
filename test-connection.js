/**
 * MongoDB Connection Test Script
 * 
 * This script tests the MongoDB connection independently
 * Run with: node backend/test-connection.js
 */

const connectDB = require('./config/database');

async function testConnection() {
  console.log('🧪 Testing MongoDB Connection...\n');
  
  try {
    await connectDB();
    console.log('\n✅ Connection test successful!');
    console.log('   MongoDB is properly configured and accessible.\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Connection test failed!');
    console.error('   Please check your MongoDB URI in backend/.env file\n');
    process.exit(1);
  }
}

// Run the test
testConnection();

