import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  password: {
    type: String,
    required: true,
  },
  verifyOTP: {
    type: Number,
    default: "",
  },
  verifyOTPExpireAt: {
    type: Number,
    default: 0,
  },
  IsAccountVerifued: {
    type: Boolean,
    default: false,
  },
  resetOTP: {
    type: String,
    default: "",
  },
  resetOtpExpireAt: {
    type: Number,
    default: 0,
  },
  resetOtpAttempts: {
    type: Number,
    default: 0,
  },
  resetOtpRequestedAt: {
    type: Number,
    default: 0,
  },
},{timestamps:true});



const userModel = mongoose.models.user || mongoose.model("user", userSchema);

export default userModel;
