const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGO_URI || !process.env.MONGO_URI.trim()) {
    console.warn("MONGO_URI belum diset. Salin .env.example menjadi .env lalu isi MONGO_URI.");
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB terhubung");
    return true;
  } catch (err) {
    console.error("Gagal konek MongoDB:", err.message);
    return false;
  }
};

module.exports = connectDB;
