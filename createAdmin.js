
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { UserModel } = require("./model/UserModel");

dotenv.config();

const createAdmin = async () => {
  try {
    const url = `mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.woyjlpa.mongodb.net/`;

    await mongoose.connect(url);

    const existingAdmin = await UserModel.findOne({
      role: "admin",
    });

    if (existingAdmin) {
      console.log("Admin account already exists.");
      return;
    }

    const admin = await UserModel.create({
      name: "ShopSphere Admin",
      email: "admin@admin.com",
      password: "admin@123",
      confirmPassword: "admin@123",
      role: "admin",
    });

    console.log("Admin account created:", admin.email);

  } catch (err) {
    console.error("Admin creation failed:", err.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
