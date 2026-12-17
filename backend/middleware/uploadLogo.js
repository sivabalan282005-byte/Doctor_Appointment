const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const types = { "image/png": ".png", "image/jpeg": ".jpg" };

const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "uploads", "logos"),
  filename: (req, file, cb) => cb(null, crypto.randomUUID() + types[file.mimetype]),
});

module.exports = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    types[file.mimetype] ? cb(null, true) : cb(new Error("Only PNG or JPG allowed")),
});