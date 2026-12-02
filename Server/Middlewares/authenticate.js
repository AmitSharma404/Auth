import jwt from "jsonwebtoken";
import userModel from "../Models/userModels.js";

export const authenticate = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ success: false, message: "Please sign in." });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ success: false, message: "Authentication is not configured." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof payload !== "object" || !payload.id) {
      return res.status(401).json({ success: false, message: "Please sign in." });
    }

    req.userId = payload.id;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Please sign in." });
  }
};

export const optionalAuthenticate = (req, res, next) => {
  if (!req.cookies?.token) {
    return next();
  }
  return authenticate(req, res, next);
};

export const requireAdmin = async (req, res, next) => {
  try {
    const user = await userModel.findById(req.userId).select("role");
    if (!user) {
      return res.status(401).json({ success: false, message: "Please sign in." });
    }
    if (user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Admin access required." });
    }
    return next();
  } catch (error) {
    console.error("Admin authorization failed:", error);
    return res.status(500).json({ success: false, message: "Unable to verify admin access." });
  }
};
