import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import userModel from "../Models/userModels.js";
import { generatecode } from "../utils/urlshortnercode.js";
import { sendPasswordResetEmail } from "../config/nodemailer.js";
import Url from "../Models/urlModel.js";

const authCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
  path: "/",
});

const ADMIN_PAGE_SIZE = 25;

const parsePage = (value) => {
  const parsedPage = Number.parseInt(value, 10);
  return Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
};

const setAuthCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
  return res.cookie("token", token, {
    ...authCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const register = async (req, res) => {
  const { name, email, password } = req.body ?? {};
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedName || !normalizedEmail || typeof password !== "string" || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email, and password are required.",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ success: false, message: "Authentication is not configured." });
  }

  try {
    const existingUser = await userModel.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new userModel({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
    });
    await user.save();

    return setAuthCookie(res, user._id).status(201).json({
      success: true,
      message: "Registration Successful",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "User already exists." });
    }
    console.error("Registration failed:", error);
    return res.status(500).json({ success: false, message: "Unable to create account." });
  }
};

export const userLogin = async (req, res) => {
  const { email, password } = req.body ?? {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedEmail || typeof password !== "string" || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ success: false, message: "Authentication is not configured." });
  }

  try {
    const user = await userModel.findOne({ email: normalizedEmail });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    return setAuthCookie(res, user._id).json({
      success: true,
      message: "Login Successful",
    });
  } catch (error) {
    console.error("Login failed:", error);
    return res.status(500).json({ success: false, message: "Unable to sign in." });
  }
};

export const forgotPassword = async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: "Enter a valid email address." });
  }

  const genericResponse = {
    success: true,
    message: "If an account exists for that email, a reset code has been sent.",
  };

  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json(genericResponse);
    }

    if (user.resetOtpRequestedAt > Date.now() - 60 * 1000) {
      return res.json(genericResponse);
    }

    const code = String(randomInt(100000, 1000000));
    user.resetOTP = createHash("sha256").update(code).digest("hex");
    user.resetOtpExpireAt = Date.now() + 10 * 60 * 1000;
    user.resetOtpAttempts = 0;
    user.resetOtpRequestedAt = Date.now();
    await user.save();

    try {
      await sendPasswordResetEmail(email, code);
    } catch (error) {
      user.resetOTP = "";
      user.resetOtpExpireAt = 0;
      user.resetOtpAttempts = 0;
      user.resetOtpRequestedAt = 0;
      await user.save();
      throw error;
    }

    return res.json(genericResponse);
  } catch (error) {
    console.error("Sending password reset email failed:", error);
    return res.status(503).json({
      success: false,
      message: "A reset email could not be sent. Please try again later.",
    });
  }
};

export const resetPassword = async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const { otp, newPassword } = req.body ?? {};

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof otp !== "string" ||
    !/^\d{6}$/.test(otp) ||
    typeof newPassword !== "string" ||
    newPassword.length < 8 ||
    Buffer.byteLength(newPassword, "utf8") > 72
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid email, six-digit code, and password between 8 and 72 bytes.",
    });
  }

  try {
    const user = await userModel.findOne({ email });
    if (
      !user ||
      typeof user.resetOTP !== "string" ||
      !/^[a-f\d]{64}$/i.test(user.resetOTP) ||
      user.resetOtpExpireAt <= Date.now() ||
      user.resetOtpAttempts >= 5
    ) {
      return res.status(400).json({ success: false, message: "Invalid or expired reset code." });
    }

    const expectedCode = Buffer.from(user.resetOTP, "hex");
    const submittedCode = createHash("sha256").update(otp).digest();
    if (!timingSafeEqual(expectedCode, submittedCode)) {
      const updatedUser = await userModel.findOneAndUpdate(
        {
          _id: user._id,
          resetOTP: user.resetOTP,
          resetOtpExpireAt: { $gt: Date.now() },
        },
        { $inc: { resetOtpAttempts: 1 } },
        { new: true }
      );
      if (updatedUser?.resetOtpAttempts >= 5) {
        await userModel.updateOne(
          { _id: user._id, resetOTP: user.resetOTP },
          { $set: { resetOTP: "", resetOtpExpireAt: 0, resetOtpAttempts: 0 } }
        );
      }
      return res.status(400).json({ success: false, message: "Invalid or expired reset code." });
    }

    const updatedUser = await userModel.findOneAndUpdate(
      {
        _id: user._id,
        resetOTP: user.resetOTP,
        resetOtpExpireAt: { $gt: Date.now() },
      },
      {
        $set: {
          password: await bcrypt.hash(newPassword, 10),
          resetOTP: "",
          resetOtpExpireAt: 0,
          resetOtpAttempts: 0,
          resetOtpRequestedAt: 0,
        },
      },
      { new: true }
    );
    if (!updatedUser) {
      return res.status(400).json({ success: false, message: "Invalid or expired reset code." });
    }

    return res.clearCookie("token", authCookieOptions()).json({
      success: true,
      message: "Password updated. Please sign in with your new password.",
    });
  } catch (error) {
    console.error("Resetting password failed:", error);
    return res.status(500).json({ success: false, message: "Unable to reset your password." });
  }
};

export const userLogout = async (req, res) => {
  return res.clearCookie("token", authCookieOptions()).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId).select("name email role").lean();
    if (!user) {
      return res.status(401).json({ success: false, message: "Please sign in." });
    }
    return res.json({ success: true, user });
  } catch (error) {
    console.error("Fetching current user failed:", error);
    return res.status(500).json({ success: false, message: "Unable to check sign-in status." });
  }
};

export const getUserUrlStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);
    const [result] = await Url.aggregate([
      { $match: { userId } },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalLinks: { $sum: 1 },
                totalClicks: { $sum: { $ifNull: ["$clickCount", 0] } },
              },
            },
          ],
          links: [
            { $addFields: { clickCount: { $ifNull: ["$clickCount", 0] } } },
            { $sort: { createdAt: -1 } },
            { $limit: 100 },
            {
              $project: {
                longUrl: 1,
                shortUrl: 1,
                shortCode: 1,
                clickCount: 1,
                createdAt: 1,
              },
            },
          ],
          topLinks: [
            { $addFields: { clickCount: { $ifNull: ["$clickCount", 0] } } },
            { $sort: { clickCount: -1, createdAt: -1 } },
            { $limit: 5 },
            {
              $project: {
                longUrl: 1,
                shortUrl: 1,
                shortCode: 1,
                clickCount: 1,
              },
            },
          ],
        },
      },
    ]);

    const summary = result?.summary[0];
    const totalLinks = summary?.totalLinks ?? 0;
    const totalClicks = summary?.totalClicks ?? 0;
    return res.json({
      success: true,
      stats: {
        totalLinks,
        totalClicks,
        averageClicks: totalLinks
          ? Math.round((totalClicks / totalLinks) * 10) / 10
          : 0,
        topLink: result?.topLinks[0] ?? null,
      },
      topLinks: result?.topLinks ?? [],
      links: result?.links ?? [],
    });
  } catch (error) {
    console.error("Fetching URL stats failed:", error);
    return res.status(500).json({ success: false, message: "Unable to load your link stats." });
  }
};

export const getAdminOverview = async (req, res) => {
  const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  try {
    const [totalUsers, totalLinks, newUsersThisWeek, newLinksThisWeek] = await Promise.all([
      userModel.countDocuments(),
      Url.countDocuments(),
      userModel.countDocuments({ createdAt: { $gte: lastWeek } }),
      Url.countDocuments({ createdAt: { $gte: lastWeek } }),
    ]);

    return res.json({
      success: true,
      overview: { totalUsers, totalLinks, newUsersThisWeek, newLinksThisWeek },
    });
  } catch (error) {
    console.error("Fetching admin overview failed:", error);
    return res.status(500).json({ success: false, message: "Unable to load admin overview." });
  }
};

export const getAdminUsers = async (req, res) => {
  try {
    const total = await userModel.countDocuments();
    const totalPages = Math.ceil(total / ADMIN_PAGE_SIZE);
    const page = Math.min(parsePage(req.query.page), Math.max(totalPages, 1));
    const users = await userModel
      .find()
      .select("name email role createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * ADMIN_PAGE_SIZE)
      .limit(ADMIN_PAGE_SIZE)
      .lean();

    return res.json({
      success: true,
      users,
      pagination: { page, pageSize: ADMIN_PAGE_SIZE, total, totalPages },
    });
  } catch (error) {
    console.error("Fetching admin users failed:", error);
    return res.status(500).json({ success: false, message: "Unable to load users." });
  }
};

export const getAdminLinks = async (req, res) => {
  try {
    const total = await Url.countDocuments();
    const totalPages = Math.ceil(total / ADMIN_PAGE_SIZE);
    const page = Math.min(parsePage(req.query.page), Math.max(totalPages, 1));
    const links = await Url.find()
      .select("shortUrl shortCode longUrl userId createdAt")
      .populate({ path: "userId", select: "name email" })
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * ADMIN_PAGE_SIZE)
      .limit(ADMIN_PAGE_SIZE)
      .lean();

    return res.json({
      success: true,
      links,
      pagination: { page, pageSize: ADMIN_PAGE_SIZE, total, totalPages },
    });
  } catch (error) {
    console.error("Fetching admin links failed:", error);
    return res.status(500).json({ success: false, message: "Unable to load shortened links." });
  }
};

export const createuserUrl = async (req, res) => {
  const { longUrl } = req.body ?? {};
  if (typeof longUrl !== "string" || !longUrl.trim()) {
    return res.status(400).json({ success: false, message: "A destination URL is required." });
  }

  const normalizedLongUrl = longUrl.trim();
  try {
    const destination = new URL(normalizedLongUrl);
    if (!["http:", "https:"].includes(destination.protocol)) {
      return res.status(400).json({ success: false, message: "Only HTTP and HTTPS URLs are allowed." });
    }
  } catch {
    return res.status(400).json({ success: false, message: "Enter a valid destination URL." });
  }

  try {
    const ownerFilter = { userId: req.userId ?? null };
    const existingUrl = await Url.findOne({ longUrl: normalizedLongUrl, ...ownerFilter });
    if (existingUrl) {
      return res.json({
        success: false,
        message: "You have already shortened this URL.",
        shortUrl: existingUrl.shortUrl,
        shortCode: existingUrl.shortCode,
      });
    }

    const shortCode = generatecode();
    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const shortUrl = `${clientUrl.replace(/\/+$/, "")}/${shortCode}`;
    const url = new Url({
      userId: req.userId ?? null,
      longUrl: normalizedLongUrl,
      shortUrl,
      shortCode,
    });

    await url.save();
    return res.status(201).json({
      success: true,
      id: url._id,
      message: "Your short URL is created.",
      shortCode,
      shortUrl,
    });
  } catch (error) {
    console.error("Creating short URL failed:", error);
    return res.status(500).json({ success: false, message: "Unable to shorten this URL." });
  }
};

export const redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOneAndUpdate(
      { shortCode },
      { $inc: { clickCount: 1 } },
      { new: true }
    );

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "URL not found",
      });
    }

    return res.json({
      success: true,
      longUrl: url.longUrl,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}