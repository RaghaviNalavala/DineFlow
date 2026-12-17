
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./Config/db");
const User = require("./Models/User");

const createAdmin = async () => {
  try {
    const {
      ADMIN_NAME,
      ADMIN_EMAIL,
      ADMIN_PHONE,
      ADMIN_PASSWORD,
    } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PHONE || !ADMIN_PASSWORD) {
      throw new Error("Admin environment variables are missing.");
    }

    await connectDB();

    const email = ADMIN_EMAIL.trim().toLowerCase();

    let admin = await User.findOne({ email }).select("+password");

    if (admin) {
      admin.name = ADMIN_NAME;
      admin.phone = ADMIN_PHONE;
      admin.password = ADMIN_PASSWORD;
      admin.role = "admin";
      admin.isActive = true;

      await admin.save();

      console.log("Existing account updated as Admin.");
    } else {
      admin = await User.create({
        name: ADMIN_NAME,
        email,
        phone: ADMIN_PHONE,
        password: ADMIN_PASSWORD,
        role: "admin",
        isActive: true,
      });

      console.log("Admin account created successfully.");
    }

    console.log("Admin Email:", admin.email);
    console.log("Admin Role:", admin.role);

  } catch (error) {
    console.error("Admin Setup Failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();