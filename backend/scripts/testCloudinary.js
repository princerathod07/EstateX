require("dotenv").config();

const cloudinary = require("../config/cloudinary");

const testConnection = async () => {
  try {
    const result = await cloudinary.api.ping();

    console.log("Cloudinary connection successful!");
    console.log("Status:", result.status);
  } catch (error) {
    console.error("Cloudinary connection failed!");
    console.error("Error:", error.message);
  }
};

testConnection();
