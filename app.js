require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const logger = require("./middlewares/logger");
const { notFound, errorHandler } = require("./middlewares/errorHandler");
const vaccinationRoutes = require("./routes/vaccinationRoutes");
const puskesmasRoutes = require("./routes/puskesmasRoutes");
const authRoutes = require("./routes/authRoutes");
const bcrypt = require("bcryptjs");
const User = require("./models/userModel");
const mongoose = require("mongoose");

const app = express();

app.use(cors());

// tunggu database tersambung sebelum lanjut
app.use(async (req, res, next) => {
  if (await connectDB()) return next();
  res.status(500).json({ status: "error", message: "Database tidak terhubung", data: null });
});

app.use(express.json());
app.use(logger);

app.get("/", (req, res) => {
  res.status(200).json({
    nama: "Delia Zahrani",
    nim: "24288240111",
    kelas: "SI5B",
    topik: 31,
    namaTopik: "Puskesmas - Jadwal Vaksinasi (MongoDB)",
    resource: "/vaccinations",
    endpoint: [
      "GET /",
      "GET /vaccinations?jenisVaksin=Hepatitis B&namaPasien=rudi&dosisKe=2&sort=-tanggal&fields=namaPasien,jenisVaksin&page=1&limit=5",
      "GET /vaccinations/:id",
      "POST /vaccinations",
      "POST /vaccinations/:id/efek-samping",
      "PUT /vaccinations/:id",
      "DELETE /vaccinations/:id",
      "GET /puskesmas",
      "POST /puskesmas",
    ],
  });
});

app.use("/vaccinations", vaccinationRoutes);
app.use("/puskesmas", puskesmasRoutes);
app.use("/api/vaccinations", vaccinationRoutes);
app.use("/api/puskesmas", puskesmasRoutes);
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

async function ensureAdmin() {
  if (mongoose.connection.readyState !== 1) return;
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  if (await User.findOne({ email })) return;
  await User.create({
    nama: "Administrator",
    email,
    password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
    role: "admin",
  });
  console.log(`Admin dibuat untuk ${email}`);
}

async function start() {
  await connectDB();
  await ensureAdmin();
  if (process.env.NODE_ENV !== "production") {
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  }
}

if (require.main === module) {
  start();
} else if (process.env.NODE_ENV === "production") {
  connectDB().then(ensureAdmin);
}

module.exports = app;
