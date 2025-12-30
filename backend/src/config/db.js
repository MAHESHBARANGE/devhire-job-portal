// Import mongoose (ODM for MongoDB)
const mongoose = require("mongoose");

/**
 * ======================================
 * MongoDB Connection Function
 * ======================================
 * This function connects your Node.js app
 * to MongoDB using Mongoose
 */
const connectDB = async () => {
  try {
    // 1️⃣ Connect to MongoDB using connection string from .env
    await mongoose.connect(process.env.MONGO_URI);

    // 2️⃣ Log success message
    console.log("MongoDB connected");
  } catch (error) {
    // 3️⃣ Log error if connection fails
    console.error(error);

    // 4️⃣ Stop the server if DB connection fails
    process.exit(1);
  }
};

// Export function to use in server.js / app.js
module.exports = connectDB;
