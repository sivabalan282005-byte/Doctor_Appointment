const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const types = { "application/pdf": ".pdf", "image/jpeg": ".jpg", "image/png": ".png" };

const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "uploads", "certificates"),
  filename: (req, file, cb) => cb(null, crypto.randomUUID() + types[file.mimetype]),
});

module.exports = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    types[file.mimetype] ? cb(null, true) : cb(new Error("Only PDF, JPG or PNG allowed")),
});