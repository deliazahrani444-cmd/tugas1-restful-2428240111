const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const { JWT_SECRET } = require("../middlewares/auth");

router.post("/register", async (req, res, next) => {
  try {
    const { nama, email, password, alamat } = req.body || {};
    if (typeof nama !== "string" || !nama.trim()) return res.status(400).json({ status: "error", message: "Nama wajib diisi", data: null });
    if (typeof email !== "string" || !email.trim()) return res.status(400).json({ status: "error", message: "Email wajib diisi", data: null });
    if (typeof password !== "string" || password.length < 6) return res.status(400).json({ status: "error", message: "Password minimal 6 karakter", data: null });

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ status: "error", message: "Email sudah terdaftar", data: null });
    }

    const user = await User.create({
      nama: nama.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role: "user",
      alamat,
    });
    res.status(201).json({ status: "success", message: "Registrasi berhasil", data: { id: user._id, nama: user.nama, email: user.email, role: user.role } });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email: String(email || "").trim().toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(String(password || ""), user.password))) {
      return res.status(401).json({ status: "error", message: "Email atau password salah", data: null });
    }

    const payload = { sub: user._id.toString(), nama: user.nama, email: user.email, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });
    res.status(200).json({ status: "success", message: "Login berhasil", data: { token, user: payload } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
