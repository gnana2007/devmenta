const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

// Load environment variables from backend/.env file
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  require('dotenv').config({ path: envPath });
  console.log(`📄 Loaded .env from: ${envPath}`);
} else {
  // Also try loading from root directory
  require('dotenv').config();
  console.log('📄 Loaded .env from default location');
}

// Cache connection for serverless environments (Vercel)
let cachedConnection = null;

const connectDB = async () => {
  // Return cached connection if available (for serverless)
  if (cachedConnection && mongoose.connection.readyState === 1) {
    console.log('♻️  Using cached MongoDB connection');
    return cachedConnection;
  }

  try {
    // Get MongoDB URI from environment variables or use default
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/codementor';
    
    // Validate MongoDB URI
    if (!mongoUri || mongoUri.trim() === '') {
      throw new Error('MongoDB URI is not provided. Please set MONGO_URI or MONGODB_URI in your .env file');
    }

    // Log connection attempt (without exposing credentials)
    const uriDisplay = mongoUri.includes('@') 
      ? mongoUri.split('@')[1] 
      : mongoUri.split('//')[1]?.split('/')[0] || mongoUri;
    console.log(`🔄 Connecting to MongoDB: ${uriDisplay}...`);
    
    // Connection options optimized for serverless
    // Note: useNewUrlParser and useUnifiedTopology are no longer needed in Mongoose 6+
    // bufferCommands and bufferMaxEntries are also deprecated/removed
    const options = {
      serverSelectionTimeoutMS: 10000, // Increased to 10s for better reliability
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      connectTimeoutMS: 10000, // Connection timeout
      maxPoolSize: 10, // Maintain up to 10 socket connections
      minPoolSize: 1, // Maintain at least 1 socket connection
      retryWrites: true, // Retry writes if they fail due to transient errors
    };

    const conn = await mongoose.connect(mongoUri, options);
    
    // Cache the connection
    cachedConnection = conn;
    
    console.log(`✅ MongoDB Connected Successfully!`);
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    console.log(`   Ready State: ${conn.connection.readyState} (1=connected)`);
    
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error:`);
    console.error(`   Error: ${error.message}`);
    
    // Provide helpful error messages
    if (error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
      console.error(`   💡 Tip: Check if the MongoDB server address is correct`);
      console.error(`   💡 Tip: For MongoDB Atlas, ensure your IP is whitelisted`);
    } else if (error.message.includes('authentication failed') || error.message.includes('bad auth')) {
      console.error(`   💡 Tip: Check your MongoDB username and password in MONGO_URI`);
    } else if (error.message.includes('timeout')) {
      console.error(`   💡 Tip: Connection timeout - check network connectivity or firewall settings`);
    } else if (error.message.includes('not provided')) {
      console.error(`   💡 Tip: Create a .env file in the backend/ folder with:`);
      console.error(`      MONGO_URI=mongodb://localhost:27017/codementor`);
      console.error(`   💡 Or for MongoDB Atlas:`);
      console.error(`      MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database`);
    }
    
    // Don't exit process in serverless environments
    if (process.env.VERCEL) {
      throw error; // Let Vercel handle it
    } else {
      console.error(`\n❌ Exiting due to MongoDB connection failure...\n`);
      process.exit(1); // Exit in traditional server environments
    }
  }
};

// Handle connection events
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
  cachedConnection = null;
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
  cachedConnection = null;
});

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed through app termination');
  process.exit(0);
});

module.exports = connectDB;

