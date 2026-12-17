const AppSetting = require("../models/AppSetting");
const fs = require("fs/promises");
const path = require("path");

// the one settings row; created with defaults if it doesn't exist yet
async function getSettings() {
  const existing = await AppSetting.findOne({ order: [["id", "ASC"]] });
  return existing || AppSetting.create({ app_name: "CareConnect" });
}

const logoUrl = (s) => (s.logo_path ? `/uploads/logos/${s.logo_path}` : null);

exports.getSettings = getSettings;
exports.logoUrl = logoUrl;

// anyone can see this: branding only
exports.getPublicSettings = async (req, res) => {
  try {
    const s = await getSettings();
    res.json({ app_name: s.app_name, logo_url: logoUrl(s) });
  } catch (err) {
    console.log("PUBLIC SETTINGS ERROR:", err);
    res.status(500).json({ message: "Could not load settings" });
  }
};

// admin only: everything
exports.getAdminSettings = async (req, res) => {
  try {
    const s = await getSettings();
    res.json({
      app_name: s.app_name,
      logo_url: logoUrl(s),
      commission_percentage: Number(s.commission_percentage),
      restriction_hours: s.restriction_hours,
    });
  } catch (err) {
    console.log("ADMIN SETTINGS ERROR:", err);
    res.status(500).json({ message: "Could not load settings" });
  }
};

const isBlank = (v) => v === undefined || v === null || String(v).trim() === "";

exports.updateSettings = async (req, res) => {
  try {
    const { app_name, commission_percentage, restriction_hours } = req.body || {};

    const name = typeof app_name === "string" ? app_name.trim() : "";
    const commission = Number(commission_percentage);
    const hours = Number(restriction_hours);

    if (
      !name || name.length > 60 ||
      isBlank(commission_percentage) || !(commission >= 0 && commission <= 100) ||
      isBlank(restriction_hours) || !Number.isInteger(hours) || hours < 0 || hours > 720
    ) {
      return res.status(400).json({
        message: "Name (max 60 characters), commission 0-100 and whole hours 0-720 required",
      });
    }

    const s = await getSettings();
    await s.update({
      app_name: name,
      commission_percentage: Math.round(commission * 100) / 100,
      restriction_hours: hours,
    });

    res.json({
      app_name: s.app_name,
      logo_url: logoUrl(s),
      commission_percentage: Number(s.commission_percentage),
      restriction_hours: s.restriction_hours,
    });
  } catch (err) {
    console.log("UPDATE SETTINGS ERROR:", err);
    res.status(500).json({ message: "Could not save settings" });
  }
};


//Upload App Logo
const logoFolder = path.join(__dirname, "..", "uploads", "logos");

exports.uploadLogo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Logo file required" });

    const s = await getSettings();
    const oldLogo = s.logo_path;
    await s.update({ logo_path: req.file.filename });

    // delete the previous logo so old files don't pile up
    if (oldLogo) await fs.unlink(path.join(logoFolder, oldLogo)).catch(() => {});

    res.json({ logo_url: logoUrl(s) });
  } catch (err) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    console.log("UPLOAD LOGO ERROR:", err);
    res.status(500).json({ message: "Could not save logo" });
  }
};