const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "development-only-change-me";

const authenticate = (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : null;
  if (!token) return res.status(401).json({ status: "error", message: "Token tidak tersedia", data: null });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ status: "error", message: "Token tidak valid atau kedaluwarsa", data: null });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ status: "error", message: "Hanya admin yang dapat menghapus data", data: null });
  }
  next();
};

module.exports = { authenticate, requireAdmin, JWT_SECRET };
